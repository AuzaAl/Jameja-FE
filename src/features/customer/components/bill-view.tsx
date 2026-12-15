"use client";

import { useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, CreditCard, ChevronRight } from "lucide-react";

import { Separator } from "@/components/ui/separator";
import { useQrSessionGuard } from "@/features/customer/use-qr-session-guard";
import { useCustomerStore } from "@/features/customer/store/customer-store";
import { PaymentDrawer } from "@/features/customer/components/payment-drawer";
import { calculateCustomerBillTotals } from "@/features/customer/utils/bill-calculation";

export interface BillViewProps {
  tableId: string;
}

export function BillView({ tableId }: BillViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isDemo = searchParams.get("demo") === "1" || searchParams.get("preview") === "1";

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedChannelId, setSelectedChannelId] = useState("channel-qris");

  const { cart, batches, activeVoucher, getConsolidatedItems } = useCustomerStore();

  const { sessionQuery, isExpiredOrInvalid } = useQrSessionGuard(tableId);

  const serverSession = sessionQuery.data?.session ?? null;
  const tableCode = sessionQuery.data?.table.code ?? tableId;

  if (isExpiredOrInvalid || (sessionQuery.isPending && !serverSession && !isDemo)) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#FAFAFA] px-6 text-center text-sm text-[#71717A]">
        {isExpiredOrInvalid ? "Sesi meja berakhir. Mengalihkan..." : "Memuat tagihan meja..."}
      </div>
    );
  }

  if (!serverSession && batches.length === 0 && cart.length === 0 && !isDemo) {
    return (
      <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] text-[#09090B] antialiased">
        <header className="relative flex items-center justify-between bg-white px-4 pt-4 pb-2">
          <Link
            href={`/qr/${tableId}/menu` as Route}
            className="flex size-9 items-center justify-center rounded-full text-[#09090B] transition-transform active:scale-90"
            aria-label="Kembali ke Menu"
          >
            <ChevronLeft className="size-6 text-[#09090B]" />
          </Link>
          <h1 className="text-[17px] font-semibold text-[#09090B]">Tagihan Meja</h1>
          <div className="size-9" />
        </header>

        <main className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <div className="flex size-16 items-center justify-center rounded-full bg-zinc-100 text-zinc-400">
            <CreditCard className="size-8" />
          </div>
          <h2 className="mt-4 text-[18px] font-semibold text-[#09090B]">Belum Ada Pesanan Aktif</h2>
          <p className="mt-1 max-w-[280px] text-[13px] text-zinc-500">
            Meja {tableId} belum memiliki pesanan yang dikirim ke dapur.
          </p>
          <Link
            href={`/qr/${tableId}/menu` as Route}
            className="mt-6 flex h-[44px] items-center justify-center rounded-xl bg-[#F59E0B] px-6 text-[14px] font-semibold text-white shadow-xs transition-all hover:bg-[#D97706] active:scale-95"
          >
            Mulai Pesan Menu
          </Link>
        </main>
      </div>
    );
  }

  const orderedItems = (() => {
    if (serverSession?.items && serverSession.items.length > 0) {
      return serverSession.items.map((it) => ({
        id: String(it.id),
        name: `${it.quantity}x ${it.menu_name}`,
        totalPrice: it.line_total,
      }));
    }

    const consolidated = getConsolidatedItems();
    if (consolidated.length > 0) {
      return consolidated.map((it) => ({
        id: it.id,
        name: `${it.quantity}x ${it.name}`,
        totalPrice: it.totalPrice,
      }));
    }

    if (cart.length > 0) {
      return cart.map((c) => ({
        id: c.cartItemId,
        name: `${c.quantity}x ${c.menuItem.name}`,
        totalPrice: c.totalItemPrice,
      }));
    }

    return [];
  })();

  const fallbackTotals = calculateCustomerBillTotals({ cart, batches, activeVoucher });
  const subtotal = serverSession ? serverSession.subtotal : fallbackTotals.subtotal;
  const discountAmount = serverSession
    ? serverSession.discount_amount
    : fallbackTotals.discountAmount;
  const pb1 = serverSession ? serverSession.tax_amount : fallbackTotals.pb1;
  const service = serverSession ? serverSession.service_charge_amount : fallbackTotals.service;
  const rounding = serverSession ? serverSession.rounding_amount : fallbackTotals.rounding;
  const finalBillTotal = serverSession
    ? serverSession.remaining_amount > 0
      ? serverSession.remaining_amount
      : serverSession.total_amount
    : fallbackTotals.grandTotal;

  const handlePayClick = () => {
    if (selectedChannelId === "channel-visa" || selectedChannelId === "channel-mastercard") {
      router.push(`/qr/${tableId}/bayar/card` as Route);
    } else if (selectedChannelId === "channel-ewallet") {
      router.push(`/qr/${tableId}/bayar/ewallet` as Route);
    } else if (selectedChannelId === "channel-cash") {
      router.push(`/qr/${tableId}/bayar/cash` as Route);
    } else {
      router.push(`/qr/${tableId}/bayar` as Route);
    }
  };

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] pb-28 text-[#09090B] antialiased">
      <header className="relative flex items-center justify-between bg-white px-4 pt-4 pb-2">
        <Link
          href={`/qr/${tableId}/status` as Route}
          className="flex size-9 items-center justify-center rounded-full text-[#09090B] transition-transform active:scale-90"
          aria-label="Kembali ke Status Pesanan"
        >
          <ChevronLeft className="size-6 text-[#09090B]" />
        </Link>
        <h1 className="text-[17px] font-semibold text-[#09090B]">Tagihan Meja</h1>
        <div className="size-9" />
      </header>

      <main className="flex-1 space-y-3.5 px-4 pt-2.5">
        <div className="flex h-[26px] w-full items-center justify-center rounded-[6px] bg-[#F4F4F5]">
          <span className="text-[12px] font-medium text-[#3F3F46]">Belum Dibayar</span>
        </div>

        <div className="border-specular-neutral overflow-hidden rounded-[16px] bg-white shadow-2xs">
          <div className="p-4 pb-3">
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-[#71717A]">JaMeja Resto · Dine-In</span>
              <span className="rounded-[6px] bg-[#F4F4F5] px-2 py-0.5 font-mono text-[11px] font-medium text-[#3F3F46]">
                {serverSession?.code ?? "DRAFT"}
              </span>
            </div>

            <h2 className="mt-1.5 text-[19px] font-semibold tracking-tight text-[#09090B]">
              Tagihan Meja {tableCode}
            </h2>
            <span className="mt-0.5 block text-[12px] text-[#71717A]">
              {serverSession?.created_at
                ? `${new Date(serverSession.created_at).toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })} · ${new Date(serverSession.created_at).toLocaleTimeString("id-ID", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })} WIB`
                : "Sesi aktif"}
            </span>
          </div>

          <div className="relative flex h-4 w-full items-center">
            <div className="absolute -left-2 size-4 rounded-full border border-[#E4E4E7] bg-[#FAFAFA]" />
            <div className="mx-3.5 w-full border-b border-[#E4E4E7]" />
            <div className="absolute -right-2 size-4 rounded-full border border-[#E4E4E7] bg-[#FAFAFA]" />
          </div>

          <div className="space-y-2.5 p-4 py-3">
            {orderedItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-[13.5px]">
                <span className="font-normal text-[#18181B]">{item.name}</span>
                <span className="font-mono text-[14px] font-semibold text-[#09090B] tabular-nums">
                  Rp {item.totalPrice.toLocaleString("id-ID")}
                </span>
              </div>
            ))}
          </div>

          <div className="relative flex h-4 w-full items-center">
            <div className="absolute -left-2 size-4 rounded-full border border-[#E4E4E7] bg-[#FAFAFA]" />
            <div className="mx-3.5 w-full border-b border-[#E4E4E7]" />
            <div className="absolute -right-2 size-4 rounded-full border border-[#E4E4E7] bg-[#FAFAFA]" />
          </div>

          <div className="space-y-2 p-4 pt-3 pb-4">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#71717A]">Subtotal ({orderedItems.length} Item)</span>
              <span className="font-mono text-[13px] font-medium text-[#27272A] tabular-nums">
                Rp {subtotal.toLocaleString("id-ID")}
              </span>
            </div>

            {discountAmount > 0 && (
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-[#71717A]">Diskon Promo JaMeja</span>
                <span className="font-mono text-[13px] font-semibold text-[#059669] tabular-nums">
                  -Rp {discountAmount.toLocaleString("id-ID")}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#71717A]">PB1 Pajak Resto (10%)</span>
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

            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#71717A]">Pembulatan</span>
              <span className="font-mono text-[13px] font-medium text-[#27272A] tabular-nums">
                Rp {rounding.toLocaleString("id-ID")}
              </span>
            </div>

            <Separator className="my-1 bg-[#E4E4E7]" />

            <div className="flex items-baseline justify-between pt-1">
              <span className="text-[14px] font-semibold tracking-wide text-[#09090B]">
                TOTAL TAGIHAN
              </span>
              <span className="font-mono text-[22px] font-semibold text-[#09090B] tabular-nums">
                Rp {finalBillTotal.toLocaleString("id-ID")}
              </span>
            </div>

            <span className="block pt-0.5 text-[11px] text-[#A1A1AA]">
              Harga sudah termasuk PB1 10% dan Service Charge 5%
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsDrawerOpen(true)}
          className="flex h-[64px] w-full items-center justify-between rounded-[14px] bg-[#F4F4F5] px-3.5 shadow-2xs transition-transform hover:bg-zinc-100 active:scale-98"
        >
          <div className="flex items-center gap-3">
            <div className="border-specular-neutral flex size-[38px] items-center justify-center rounded-[10px] bg-white shadow-2xs">
              <CreditCard className="size-5 text-[#09090B]" />
            </div>
            <span className="text-[14px] font-semibold text-[#09090B]">
              Pilih Metode Pembayaran
            </span>
          </div>
          <ChevronRight className="size-4 text-zinc-500" />
        </button>
      </main>

      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="border-specular-neutral pointer-events-auto flex h-[62px] w-full items-center justify-between rounded-[16px] bg-white px-4 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          <div className="flex flex-col">
            <span className="text-[11px] font-medium text-[#71717A]">Total Pembayaran</span>
            <span className="font-mono text-[20px] font-semibold text-[#09090B] tabular-nums">
              Rp {finalBillTotal.toLocaleString("id-ID")}
            </span>
          </div>

          <button
            type="button"
            onClick={handlePayClick}
            className="border-specular-status flex h-[46px] min-w-[155px] items-center justify-center rounded-[12px] bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] px-5 text-[14px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all [--specular-color:#F59E0B] hover:brightness-105 active:scale-95"
          >
            Bayar
          </button>
        </div>
      </div>

      <PaymentDrawer
        tableParam={tableId}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        selectedChannelId={selectedChannelId}
        onSelectChannel={setSelectedChannelId}
      />
    </div>
  );
}
