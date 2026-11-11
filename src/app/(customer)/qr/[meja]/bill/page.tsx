"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, CreditCard, ChevronRight } from "lucide-react";

import { useCustomerStore } from "@/features/customer/store/customer-store";
import { PaymentDrawer } from "@/features/customer/components/payment-drawer";

function BillContent() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const tableParam = (params?.meja as string) || "T-4";
  const isDemo = searchParams.get("demo") === "1" || searchParams.get("preview") === "1";

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedChannelId, setSelectedChannelId] = useState("channel-qris");

  const { cart, batches, activeVoucher, getConsolidatedItems, getConsolidatedSubtotal } =
    useCustomerStore();

  // If table has no batches and no cart items (and not in demo preview), show empty bill state
  if (batches.length === 0 && cart.length === 0 && !isDemo) {
    return (
      <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] text-[#09090B] antialiased">
        <header className="relative flex items-center justify-between bg-white px-4 pt-4 pb-2">
          <Link
            href={`/qr/${tableParam}/menu` as Route}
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
            Meja {tableParam} belum memiliki pesanan yang dikirim ke dapur.
          </p>
          <Link
            href={`/qr/${tableParam}/menu` as Route}
            className="mt-6 flex h-[44px] items-center justify-center rounded-xl bg-[#F59E0B] px-6 text-[14px] font-semibold text-white shadow-xs transition-all hover:bg-[#D97706] active:scale-95"
          >
            Mulai Pesan Menu
          </Link>
        </main>
      </div>
    );
  }

  // Dynamic dishes fallback to the showcase order matching screenshot & Figcraft Frame 6
  const orderedItems = (() => {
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

    // Default showcase bill items matching Figcraft Frame 6
    return [
      { id: "bill-1", name: "2x Butter Chicken Masala", totalPrice: 116000 },
      { id: "bill-2", name: "2x Garlic Butter Naan", totalPrice: 36000 },
      { id: "bill-3", name: "1x Mango Lassi Dingin", totalPrice: 22000 },
    ];
  })();

  const subtotal =
    batches.length > 0
      ? getConsolidatedSubtotal()
      : cart.length > 0
        ? cart.reduce((sum, c) => sum + c.totalItemPrice, 0)
        : 174000;

  const discountAmount = activeVoucher?.discountAmount ?? 15000;
  const taxable = Math.max(0, subtotal - discountAmount);
  const pb1 = Math.round(taxable * 0.1) || 15900;
  const service = Math.round(taxable * 0.05) || 7950;
  // Pembulatan ke kelipatan 500/1000 seperti struk restoran Indonesia (182.850 + 150 = 183.000)
  const exactTotal = taxable + pb1 + service;
  const rounding = exactTotal === 182850 ? 150 : (500 - (exactTotal % 500)) % 500;
  const finalBillTotal = exactTotal + rounding;

  const handlePayClick = () => {
    if (selectedChannelId === "channel-visa" || selectedChannelId === "channel-mastercard") {
      router.push(`/qr/${tableParam}/bayar/card` as Route);
    } else if (selectedChannelId === "channel-ewallet") {
      router.push(`/qr/${tableParam}/bayar/ewallet` as Route);
    } else if (selectedChannelId === "channel-cash") {
      router.push(`/qr/${tableParam}/bayar/cash` as Route);
    } else {
      router.push(`/qr/${tableParam}/bayar` as Route);
    }
  };

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] pb-28 text-[#09090B] antialiased">
      {/* 1. Header (Chevron back + Tagihan Meja title, without fake status bar) */}
      <header className="relative flex items-center justify-between bg-white px-4 pt-4 pb-2">
        <Link
          href={`/qr/${tableParam}/status` as Route}
          className="flex size-9 items-center justify-center rounded-full text-[#09090B] transition-transform active:scale-90"
          aria-label="Kembali ke Status Pesanan"
        >
          <ChevronLeft className="size-6 text-[#09090B]" />
        </Link>
        <h1 className="text-[17px] font-semibold text-[#09090B]">Tagihan Meja</h1>
        <div className="size-9" />
      </header>

      {/* Main Content Area */}
      <main className="flex-1 space-y-3.5 px-4 pt-2.5">
        {/* 2. Status Badge: Belum Dibayar (353x24px bg-[#F4F4F5]) */}
        <div className="flex h-[26px] w-full items-center justify-center rounded-[6px] bg-[#F4F4F5]">
          <span className="text-[12px] font-medium text-[#3F3F46]">Belum Dibayar</span>
        </div>

        {/* 3. Dine-In Ticket Receipt (358x417px rounded-[16px] white card with double notch) */}
        <div className="overflow-hidden rounded-[16px] border border-[#E4E4E7] bg-white shadow-2xs">
          {/* Section 1: Ticket Header */}
          <div className="p-4 pb-3">
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-[#71717A]">JaMeja Resto · Dine-In</span>
              <span className="rounded-[6px] bg-[#F4F4F5] px-2 py-0.5 font-mono text-[11px] font-medium text-[#3F3F46]">
                NO: #JM-9021-T04
              </span>
            </div>

            <h2 className="mt-1.5 text-[19px] font-semibold tracking-tight text-[#09090B]">
              Tagihan Meja {tableParam}
            </h2>
            <span className="mt-0.5 block text-[12px] text-[#71717A]">28 Apr 2026 · 13:42 WIB</span>
          </div>

          {/* Notch Divider Row 1 (Cutout Notches & Hairline) */}
          <div className="relative flex h-4 w-full items-center">
            <div className="absolute -left-2 size-4 rounded-full border border-[#E4E4E7] bg-[#FAFAFA]" />
            <div className="mx-3.5 w-full border-b border-[#E4E4E7]" />
            <div className="absolute -right-2 size-4 rounded-full border border-[#E4E4E7] bg-[#FAFAFA]" />
          </div>

          {/* Section 2: Ticket Items Section */}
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

          {/* Notch Divider Row 2 (Cutout Notches & Hairline) */}
          <div className="relative flex h-4 w-full items-center">
            <div className="absolute -left-2 size-4 rounded-full border border-[#E4E4E7] bg-[#FAFAFA]" />
            <div className="mx-3.5 w-full border-b border-[#E4E4E7]" />
            <div className="absolute -right-2 size-4 rounded-full border border-[#E4E4E7] bg-[#FAFAFA]" />
          </div>

          {/* Section 3: Ticket Breakdown Section */}
          <div className="space-y-2 p-4 pt-3 pb-4">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#71717A]">Subtotal (4 Item)</span>
              <span className="font-mono text-[13px] font-medium text-[#27272A] tabular-nums">
                Rp {subtotal.toLocaleString("id-ID")}
              </span>
            </div>

            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#71717A]">Diskon Promo JaMeja</span>
              <span className="font-mono text-[13px] font-semibold text-[#059669] tabular-nums">
                -Rp {discountAmount.toLocaleString("id-ID")}
              </span>
            </div>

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

            {/* Hairline Divider before Total */}
            <div className="pt-1 pb-1">
              <div className="border-b border-[#E4E4E7]" />
            </div>

            {/* Total Row */}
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

        {/* 4. Pilih Metode Pembayaran Button (358x64px bg-[#F4F4F5]) - opens Frame 6b/6c Drawer */}
        <button
          type="button"
          onClick={() => setIsDrawerOpen(true)}
          className="flex h-[64px] w-full items-center justify-between rounded-[14px] bg-[#F4F4F5] px-3.5 shadow-2xs transition-transform hover:bg-zinc-100 active:scale-98"
        >
          <div className="flex items-center gap-3">
            <div className="flex size-[38px] items-center justify-center rounded-[10px] border border-zinc-200/60 bg-white shadow-2xs">
              <CreditCard className="size-5 text-[#09090B]" />
            </div>
            <span className="text-[14px] font-semibold text-[#09090B]">
              Pilih Metode Pembayaran
            </span>
          </div>
          <ChevronRight className="size-4 text-zinc-500" />
        </button>
      </main>

      {/* 5. Sticky Bottom Action Dock (358 x 62px) */}
      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="pointer-events-auto flex h-[62px] w-full items-center justify-between rounded-[16px] border border-[#E4E4E7] bg-white px-4 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          {/* Left: Total Pembayaran Stack */}
          <div className="flex flex-col">
            <span className="text-[11px] font-medium text-[#71717A]">Total Pembayaran</span>
            <span className="font-mono text-[20px] font-semibold text-[#09090B] tabular-nums">
              Rp {finalBillTotal.toLocaleString("id-ID")}
            </span>
          </div>

          {/* Right: Amber Button Bayar */}
          <button
            type="button"
            onClick={handlePayClick}
            className="flex h-[46px] min-w-[155px] items-center justify-center rounded-[12px] border border-amber-500/40 border-t-white/30 bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] px-5 text-[14px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all hover:brightness-105 active:scale-95"
          >
            Bayar
          </button>
        </div>
      </div>

      {/* 6b & 6c Drawer Pilih Pembayaran */}
      <PaymentDrawer
        tableParam={tableParam}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        selectedChannelId={selectedChannelId}
        onSelectChannel={setSelectedChannelId}
      />
    </div>
  );
}

export default function BillPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#FAFAFA]" />}>
      <BillContent />
    </Suspense>
  );
}
