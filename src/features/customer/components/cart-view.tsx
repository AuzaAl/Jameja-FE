"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { ChevronLeft, Tag, Trash2, UtensilsCrossed, X } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { QuantityStepper } from "@/components/shared/quantity-stepper";
import { submitQrOrder, validateQrVoucher } from "@/features/customer/api";
import { EmptyCartView } from "@/features/customer/components/empty-cart-view";
import { useQrRoute } from "@/features/customer/qr-context";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import { useQrSessionGuard } from "@/features/customer/use-qr-session-guard";
import { calculateCustomerBillTotals } from "@/features/customer/utils/bill-calculation";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";

export interface CartViewProps {
  tableId: string;
}

export function CartView({ tableId }: CartViewProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const qrRoute = useQrRoute(tableId);
  const { sessionQuery, isExpiredOrInvalid, effectiveToken } = useQrSessionGuard(tableId);

  const {
    cart,
    customerName,
    guestCount,
    updateCartQty,
    clearCart,
    activeVoucher,
    setActiveVoucher,
    removeVoucher,
    getCartItemCount,
    getCartSubtotal,
    submitOrderToKitchen,
  } = useCustomerStore();

  const [voucherInput, setVoucherInput] = useState(activeVoucher?.code ?? "");

  const settings = sessionQuery.data?.settings ?? qrRoute.settings ?? null;
  const distinctCount = cart.length;
  const itemCount = getCartItemCount();
  const subtotal = getCartSubtotal();

  const totals = calculateCustomerBillTotals({
    cart,
    batches: [],
    activeVoucher,
    settings,
  });

  const validateVoucherMutation = useMutation({
    mutationFn: (code: string) => validateQrVoucher(effectiveToken, code, subtotal),
    onSuccess: (res) => {
      setActiveVoucher({
        code: res.voucher.code,
        label: res.voucher.name,
        discountAmount: res.discount_amount,
        type: res.voucher.type,
        value: res.voucher.value,
      });
      setVoucherInput(res.voucher.code);
      toast.success(
        `Voucher ${res.voucher.code} diterapkan (-Rp ${res.discount_amount.toLocaleString("id-ID")})`,
      );
    },
    onError: (err) => {
      toast.error(toApiError(err).message);
    },
  });

  const handleApplyVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = voucherInput.trim().toUpperCase();
    if (!cleaned || validateVoucherMutation.isPending) return;
    validateVoucherMutation.mutate(cleaned);
  };

  const checkoutMutation = useMutation({
    mutationFn: async () => {
      const note = customerName ? `Tamu: ${customerName} (${guestCount} orang)` : undefined;
      return submitQrOrder(effectiveToken, cart, note, activeVoucher?.code ?? null);
    },
    onSuccess: async (order) => {
      submitOrderToKitchen();
      removeVoucher();
      await queryClient.invalidateQueries({
        queryKey: queryKeys.tableSession.byQrToken(effectiveToken),
      });
      await queryClient.invalidateQueries({
        queryKey: ["qr-notifications", effectiveToken],
      });
      toast.success(`Pesanan ${order.code} berhasil dikirim ke Dapur & Bar!`);
      router.push(qrRoute.buildPath("status") as Route);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  if (isExpiredOrInvalid) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#FAFAFA] px-6 text-center text-sm text-[#71717A]">
        Sesi meja berakhir. Mengalihkan...
      </div>
    );
  }

  if (cart.length === 0) {
    return <EmptyCartView tableParam={effectiveToken} />;
  }

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] pb-28 text-[#09090B]">
      <header className="relative flex h-14 items-center justify-between bg-white px-4">
        <Link
          href={qrRoute.buildPath("menu") as Route}
          className="flex size-9 items-center justify-center rounded-full text-[#09090B] transition-transform active:scale-90"
          aria-label="Kembali ke Menu"
        >
          <ChevronLeft className="size-6 text-[#09090B]" />
        </Link>
        <h1 className="text-[17px] font-semibold text-[#09090B]">Keranjang</h1>
        <div className="size-9" />
      </header>

      <main className="flex-1 space-y-3.5 px-4 pt-3">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-normal text-[#71717A]">
            {distinctCount} Hidangan Dipilih
          </span>
          <button
            type="button"
            onClick={() => {
              if (confirm("Kosongkan semua hidangan di keranjang?")) {
                clearCart();
                setVoucherInput("");
                toast.info("Keranjang pesanan dikosongkan.");
              }
            }}
            className="flex items-center gap-1.5 text-[12px] font-medium whitespace-nowrap text-[#DC2626] transition-opacity hover:opacity-80 active:scale-95"
          >
            <Trash2 className="size-3.5" />
            <span>Hapus Semua</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {cart.map((item) => {
            const noteLine = [
              item.selectedModifiers.map((m) => m.name).join(", "),
              item.specialNotes?.trim(),
            ]
              .filter(Boolean)
              .join(" · ");

            return (
              <div
                key={item.cartItemId}
                className="border-specular-neutral flex items-center justify-between gap-2 rounded-[14px] bg-white p-3 shadow-2xs"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="border-specular-neutral relative size-[64px] shrink-0 overflow-hidden rounded-[10px] bg-zinc-50">
                    {item.menuItem.image ? (
                      <Image
                        src={item.menuItem.image}
                        alt={item.menuItem.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-zinc-400">
                        <UtensilsCrossed className="size-5" />
                      </div>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <h2 className="truncate text-[14.5px] font-semibold text-[#09090B]">
                      {item.menuItem.name}
                    </h2>
                    {noteLine && (
                      <span className="mt-0.5 truncate text-[12px] text-[#71717A]">{noteLine}</span>
                    )}
                    <span className="mt-1 font-mono text-[13.5px] font-semibold text-[#09090B] tabular-nums">
                      Rp {item.totalItemPrice.toLocaleString("id-ID")}
                    </span>
                  </div>
                </div>

                <QuantityStepper
                  size="sm"
                  value={item.quantity}
                  onChange={(nextQty) => updateCartQty(item.cartItemId, nextQty - item.quantity)}
                />
              </div>
            );
          })}
        </div>

        {/* Real Highlighted Voucher Input Box */}
        <div className="border-specular-neutral rounded-[14px] bg-white p-3.5 shadow-2xs">
          <label
            htmlFor="qr-voucher-input"
            className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold text-[#18181B]"
          >
            <Tag className="size-3.5 text-[#52525B]" />
            <span>Kode Promo / Voucher</span>
          </label>

          {activeVoucher ? (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3 py-2.5">
              <div className="min-w-0 flex-1">
                <span className="block font-mono text-[13px] font-semibold text-[#09090B]">
                  {activeVoucher.code}
                </span>
                <span className="block truncate text-[11.5px] text-[#059669]">
                  {activeVoucher.label} · Hemat Rp {totals.discountAmount.toLocaleString("id-ID")}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  removeVoucher();
                  setVoucherInput("");
                }}
                aria-label="Hapus voucher"
                className="border-specular-neutral flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#52525B] hover:text-[#09090B]"
              >
                <X className="size-4" />
              </button>
            </div>
          ) : (
            <form onSubmit={handleApplyVoucher} className="flex items-center gap-2">
              <input
                id="qr-voucher-input"
                type="text"
                value={voucherInput}
                onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                placeholder="Masukkan kode promo (mis. JAMEJA15)"
                autoComplete="off"
                className="h-[42px] min-w-0 flex-1 rounded-[10px] border border-[#D4D4D8] bg-white px-3 font-mono text-[13px] font-medium text-[#09090B] uppercase transition outline-none placeholder:font-sans placeholder:font-normal placeholder:text-[#A1A1AA] placeholder:normal-case focus:border-[#09090B] focus:ring-2 focus:ring-[#09090B]/10"
              />
              <button
                type="submit"
                disabled={!voucherInput.trim() || validateVoucherMutation.isPending}
                className="flex h-[42px] shrink-0 items-center justify-center rounded-[10px] bg-[#18181B] px-4 text-[13px] font-semibold whitespace-nowrap text-white transition hover:opacity-95 active:scale-95 disabled:opacity-40"
              >
                {validateVoucherMutation.isPending ? "Cek..." : "Terapkan"}
              </button>
            </form>
          )}
        </div>

        {/* Dynamic Breakdown Card — only shows non-zero tax/service/rounding lines */}
        <div className="border-specular-neutral rounded-[14px] bg-white p-4 shadow-2xs">
          <div className="space-y-2 text-[13px]">
            <div className="flex items-center justify-between">
              <span className="text-[#71717A]">Subtotal ({itemCount} Item)</span>
              <span className="font-mono font-semibold text-[#18181B] tabular-nums">
                Rp {totals.subtotal.toLocaleString("id-ID")}
              </span>
            </div>

            {totals.discountAmount > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-[#71717A]">
                  Diskon{activeVoucher?.code ? ` (${activeVoucher.code})` : ""}
                </span>
                <span className="font-mono font-semibold text-[#059669] tabular-nums">
                  -Rp {totals.discountAmount.toLocaleString("id-ID")}
                </span>
              </div>
            )}

            {totals.service > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-[#71717A]">Service Charge ({totals.servicePercent}%)</span>
                <span className="font-mono font-medium text-[#27272A] tabular-nums">
                  Rp {totals.service.toLocaleString("id-ID")}
                </span>
              </div>
            )}

            {totals.pb1 > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-[#71717A]">PB1 Resto ({totals.taxPercent}%)</span>
                <span className="font-mono font-medium text-[#27272A] tabular-nums">
                  Rp {totals.pb1.toLocaleString("id-ID")}
                </span>
              </div>
            )}

            {totals.rounding !== 0 && (
              <div className="flex items-center justify-between">
                <span className="text-[#71717A]">Pembulatan</span>
                <span className="font-mono font-medium text-[#27272A] tabular-nums">
                  Rp {totals.rounding.toLocaleString("id-ID")}
                </span>
              </div>
            )}
          </div>
        </div>
      </main>

      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="border-specular-neutral pointer-events-auto flex min-h-[62px] w-full items-center justify-between gap-2.5 rounded-[16px] bg-white px-4 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-[11px] font-medium text-[#71717A]">Total Pesanan</span>
            <span className="truncate font-mono text-[18px] font-semibold text-[#09090B] tabular-nums">
              Rp {totals.grandTotal.toLocaleString("id-ID")}
            </span>
          </div>

          <button
            type="button"
            disabled={checkoutMutation.isPending}
            onClick={() => checkoutMutation.mutate()}
            className="border-specular-status flex h-[44px] shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] px-5 text-[13.5px] font-semibold whitespace-nowrap text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all [--specular-color:#F59E0B] hover:brightness-105 active:scale-95 disabled:opacity-60"
          >
            {checkoutMutation.isPending ? "Mengirim..." : "Kirim Pesanan"}
          </button>
        </div>
      </div>
    </div>
  );
}
