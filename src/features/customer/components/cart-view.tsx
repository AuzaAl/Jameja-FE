"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { ChevronLeft, Trash2, Tag } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { QuantityStepper } from "@/components/shared/quantity-stepper";
import { submitQrOrder } from "@/features/customer/api";
import { EmptyCartView } from "@/features/customer/components/empty-cart-view";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import { useQrSessionGuard } from "@/features/customer/use-qr-session-guard";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";

export interface CartViewProps {
  tableId: string;
}

export function CartView({ tableId }: CartViewProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isExpiredOrInvalid } = useQrSessionGuard(tableId);

  const {
    cart,
    customerName,
    guestCount,
    updateCartQty,
    clearCart,
    activeVoucher,
    applyVoucher,
    removeVoucher,
    getCartItemCount,
    getCartSubtotal,
    getCartPb1Tax,
    getCartServiceCharge,
    getCartGrandTotal,
    submitOrderToKitchen,
  } = useCustomerStore();

  const distinctCount = cart.length;
  const itemCount = getCartItemCount();
  const subtotal = getCartSubtotal();
  const discountAmount = activeVoucher?.discountAmount || 0;
  const pb1 = getCartPb1Tax();
  const service = getCartServiceCharge();
  const grandTotal = getCartGrandTotal();

  const handleApplyVoucherCode = (code: string) => {
    const success = applyVoucher(code);
    if (success) {
      toast.success("Voucher diskon Rp 15.000 berhasil diterapkan!", {
        description: "Potongan harga langsung aktif pada total tagihan.",
      });
    } else {
      toast.error("Kode voucher tidak valid", {
        description: "Gunakan kode: JAMEJA15 atau HAPPYHOUR",
      });
    }
  };

  const checkoutMutation = useMutation({
    mutationFn: async () => {
      const note = customerName ? `Tamu: ${customerName} (${guestCount} orang)` : undefined;
      return submitQrOrder(tableId, cart, note);
    },
    onSuccess: async (order) => {
      submitOrderToKitchen();
      await queryClient.invalidateQueries({
        queryKey: queryKeys.tableSession.byQrToken(tableId),
      });
      toast.success(`Pesanan ${order.code} berhasil dikirim ke Dapur & Bar!`, {
        description: "Koki segera menyiapkan hidangan Anda.",
      });
      router.push(`/qr/${encodeURIComponent(tableId)}/status` as Route);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const handleCheckout = () => {
    if (cart.length === 0 || checkoutMutation.isPending) return;
    checkoutMutation.mutate();
  };

  if (isExpiredOrInvalid) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#FAFAFA] px-6 text-center text-sm text-[#71717A]">
        Sesi meja berakhir. Mengalihkan...
      </div>
    );
  }

  if (cart.length === 0) {
    return <EmptyCartView tableParam={tableId} />;
  }

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] pb-28 text-[#09090B]">
      <header className="relative flex items-center justify-between bg-white px-4 pt-4 pb-2">
        <Link
          href={`/qr/${tableId}/menu` as Route}
          className="flex size-9 items-center justify-center rounded-full text-[#09090B] transition-transform active:scale-90"
          aria-label="Kembali ke Menu"
        >
          <ChevronLeft className="size-6 text-[#09090B]" />
        </Link>
        <h1 className="text-[17px] font-semibold text-[#09090B]">Keranjang</h1>
        <div className="size-9" />
      </header>

      <main className="flex-1 space-y-3.5 px-4 pt-2">
        <div className="flex items-center justify-between pt-1">
          <span className="text-[13px] font-normal text-[#A1A1AA]">
            {distinctCount} Hidangan Dipilih
          </span>
          <button
            type="button"
            onClick={() => {
              if (confirm("Kosongkan semua hidangan di keranjang?")) {
                clearCart();
                toast.info("Keranjang pesanan dikosongkan.");
              }
            }}
            className="flex items-center gap-1.5 text-[12px] font-medium text-[#EF4444] transition-opacity hover:opacity-80 active:scale-95"
          >
            <Trash2 className="size-3.5" />
            <span>Hapus Semua</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {cart.map((item) => {
            const modText =
              item.selectedModifiers.length > 0
                ? `• ${item.selectedModifiers.map((m) => m.name).join(", ")}`
                : item.portion?.name
                  ? `• ${item.portion.name}`
                  : null;

            return (
              <div
                key={item.cartItemId}
                className="border-specular-neutral flex items-center justify-between rounded-[16px] bg-white p-3 shadow-2xs"
              >
                <div className="flex min-w-0 items-center gap-3 pr-2">
                  <div className="border-specular-neutral relative size-[68px] shrink-0 overflow-hidden rounded-[12px] bg-zinc-50">
                    {item.menuItem.image ? (
                      <Image
                        src={item.menuItem.image}
                        alt={item.menuItem.name}
                        fill
                        sizes="68px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-2xl select-none">
                        🍛
                      </div>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-col">
                    <h2 className="truncate text-[15px] font-semibold text-[#09090B]">
                      {item.menuItem.name}
                    </h2>
                    {modText && (
                      <span className="mt-0.5 truncate text-[12px] text-[#71717A]">{modText}</span>
                    )}
                    <span className="mt-1 font-mono text-[14px] font-semibold text-[#09090B] tabular-nums">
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

        <div className="border-specular-neutral flex h-[41px] w-full items-center justify-between rounded-[14px] bg-[#FAFAFA] px-3.5">
          <div className="flex items-center gap-2">
            <Tag className="size-4 text-[#71717A]" />
            <span className="text-[12px] font-medium tracking-wide text-[#71717A] uppercase">
              {activeVoucher ? activeVoucher.code : "KODE PROMO / VOUCHER"}
            </span>
          </div>

          {activeVoucher ? (
            <button
              type="button"
              onClick={removeVoucher}
              className="flex h-[23px] items-center rounded-[8px] bg-emerald-50 px-2.5 text-[11px] font-semibold text-[#059669] transition-transform active:scale-95"
            >
              Terpasang ✕
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleApplyVoucherCode("JAMEJA15")}
              className="flex h-[23px] items-center rounded-[8px] bg-[#FEF3C7] px-3 text-[11px] font-semibold text-[#D97706] transition-transform hover:bg-amber-100 active:scale-95"
            >
              Pakai
            </button>
          )}
        </div>

        <div className="border-specular-neutral relative overflow-hidden rounded-[16px] bg-white shadow-2xs">
          <div className="space-y-2 px-4 pt-3.5 pb-3">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#71717A]">Subtotal ({itemCount} Item)</span>
              <span className="font-mono text-[13.5px] font-semibold text-[#18181B] tabular-nums">
                Rp {subtotal.toLocaleString("id-ID")}
              </span>
            </div>

            {activeVoucher && (
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-[#71717A]">{activeVoucher.label}</span>
                <span className="font-mono text-[13.5px] font-semibold text-[#059669] tabular-nums">
                  -Rp {discountAmount.toLocaleString("id-ID")}
                </span>
              </div>
            )}
          </div>

          <div className="relative flex h-4 w-full items-center">
            <div className="absolute -left-2 size-4 rounded-full border border-[#E4E4E7] bg-[#FAFAFA]" />
            <div className="mx-3.5 w-full border-b border-[#E4E4E7]" />
            <div className="absolute -right-2 size-4 rounded-full border border-[#E4E4E7] bg-[#FAFAFA]" />
          </div>

          <div className="space-y-2 px-4 pt-2.5 pb-3.5">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#71717A]">PB1 Resto (10%)</span>
              <span className="font-mono text-[13px] font-medium text-[#27272A] tabular-nums">
                Rp {pb1.toLocaleString("id-ID")}
              </span>
            </div>

            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#71717A]">Service Charge (5%)</span>
              <span className="font-mono text-[13px] font-medium text-[#27272A] tabular-nums">
                Rp {service.toLocaleString("id-ID")}
              </span>
            </div>
          </div>
        </div>
      </main>

      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="border-specular-neutral pointer-events-auto flex h-[62px] w-full items-center justify-between rounded-[16px] bg-white px-4 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          <div className="flex flex-col">
            <span className="text-[11px] font-medium text-[#71717A]">Total Tagihan</span>
            <span className="font-mono text-[20px] font-semibold text-[#09090B] tabular-nums">
              Rp {grandTotal.toLocaleString("id-ID")}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCheckout}
            className="border-specular-status flex h-[46px] min-w-[184px] items-center justify-center rounded-[12px] bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] px-5 text-[14px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all [--specular-color:#F59E0B] hover:brightness-105 active:scale-95"
          >
            Lanjut Pembayaran
          </button>
        </div>
      </div>
    </div>
  );
}
