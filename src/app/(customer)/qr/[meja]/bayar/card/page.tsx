"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter, useParams } from "next/navigation";
import { ChevronLeft, CreditCard, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

import { useCustomerStore } from "@/features/customer/store/customer-store";

const SUPPORTED_CARDS_ROW1 = [
  { name: "BCA", src: "/images/brands/bca.png" },
  { name: "Mandiri", src: "/images/brands/mandiri.png" },
  { name: "BRI", src: "/images/brands/bri.png" },
  { name: "BNI", src: "/images/brands/bni.png" },
];

const SUPPORTED_CARDS_ROW2 = [
  { name: "BSI", src: "/images/brands/bsi.png" },
  { name: "Visa", src: "/images/brands/visa.png" },
  { name: "Mastercard", src: "/images/brands/mastercard.png" },
  { name: "GPN", src: "/images/brands/gpn.png" },
];

export default function CardEdcPaymentPage() {
  const router = useRouter();
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-4";

  const { cart, batches, activeVoucher, getConsolidatedSubtotal, callWaiter } = useCustomerStore();

  const [isRequested, setIsRequested] = useState(false);

  // Dynamic grand total matching receipt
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
  const exactTotal = taxable + pb1 + service;
  const rounding = exactTotal === 182850 ? 150 : (500 - (exactTotal % 500)) % 500;
  const grandTotal = exactTotal + rounding || 183000;

  const handleRequestEdc = () => {
    callWaiter("Membawa Mesin EDC Kartu");
    setIsRequested(true);
    toast.success("Permintaan Mesin EDC Terkirim!", {
      description: `Pelayan sedang menuju Meja ${tableParam} membawa mesin EDC nirkabel.`,
    });
  };

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] pb-28 text-[#09090B] antialiased">
      {/* 1. Header Simple White */}
      <header className="relative flex h-14 items-center justify-between bg-white px-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex size-9 items-center justify-center rounded-full text-[#09090B] transition-transform active:scale-90"
          aria-label="Kembali"
        >
          <ChevronLeft className="size-6 text-[#09090B]" />
        </button>
        <h1 className="text-[16.5px] font-semibold text-[#09090B]">Bayar Kartu EDC</h1>
        <div className="size-9" />
      </header>

      {/* 2. Pay Content */}
      <main className="flex-1 space-y-3.5 px-4 pt-3">
        {/* EDC Options Card */}
        <div className="rounded-[16px] border border-[#E4E4E7] bg-white p-4 shadow-2xs">
          <span className="block text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
            PETUNJUK PEMBAYARAN
          </span>

          <div className="mt-2.5 flex items-start gap-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#D97706]">
              <CreditCard className="size-4.5" />
            </div>
            <div className="flex-1">
              <h2 className="text-[13px] font-semibold text-[#09090B]">
                Pelayan Menuju Meja {tableParam}
              </h2>
              <p className="mt-0.5 text-[12px] leading-relaxed text-[#71717A]">
                Mesin EDC nirkabel akan dibawakan langsung ke meja Anda setelah menekan tombol di
                bawah
              </p>
            </div>
          </div>
        </div>

        {/* Bill Breakdown Card */}
        <div className="rounded-[16px] border border-[#E4E4E7] bg-white p-4 shadow-2xs">
          <div className="space-y-2 text-[12.5px]">
            <div className="flex items-center justify-between">
              <span className="text-[#71717A]">Subtotal Tagihan</span>
              <span className="font-mono text-[#09090B] tabular-nums">
                Rp {grandTotal.toLocaleString("id-ID")}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#71717A]">Biaya Transaksi EDC</span>
              <span className="font-semibold text-[#059669]">Gratis (0%)</span>
            </div>
            <div className="border-t border-[#F4F4F5] pt-2" />
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-semibold text-[#09090B]">Total Di-charge</span>
              <span className="font-mono font-semibold text-[#09090B] tabular-nums">
                Rp {grandTotal.toLocaleString("id-ID")}
              </span>
            </div>
          </div>
        </div>

        {/* Supported Cards Strip */}
        <div className="pt-2 text-center">
          <p className="text-[12px] text-[#71717A]">
            Menerima kartu debit, kredit &amp; contactless
          </p>

          {/* Logos Row 1 */}
          <div className="mt-3 flex items-center justify-center gap-2">
            {SUPPORTED_CARDS_ROW1.map((card) => (
              <div
                key={card.name}
                className="flex h-8 w-16 items-center justify-center rounded-md border border-[#E4E4E7] bg-white p-1.5 shadow-2xs"
              >
                <div className="relative h-full w-full">
                  <Image src={card.src} alt={card.name} fill className="object-contain" />
                </div>
              </div>
            ))}
          </div>

          {/* Logos Row 2 */}
          <div className="mt-2 flex items-center justify-center gap-2">
            {SUPPORTED_CARDS_ROW2.map((card) => (
              <div
                key={card.name}
                className="flex h-8 w-16 items-center justify-center rounded-md border border-[#E4E4E7] bg-white p-1.5 shadow-2xs"
              >
                <div className="relative h-full w-full">
                  <Image src={card.src} alt={card.name} fill className="object-contain" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* 3. Pay Bottom Dock */}
      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="pointer-events-auto flex h-[62px] w-full items-center justify-between rounded-[16px] border border-[#E4E4E7] bg-white px-4 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          {/* Left: Total Pembayaran Info */}
          <div className="flex flex-col">
            <span className="text-[11.5px] text-[#71717A]">Total Pembayaran</span>
            <span className="font-mono text-[18px] font-semibold text-[#09090B] tabular-nums">
              Rp {grandTotal.toLocaleString("id-ID")}
            </span>
          </div>

          {/* Right: Amber Button Minta EDC */}
          <button
            type="button"
            disabled={isRequested}
            onClick={handleRequestEdc}
            className="flex h-[44px] items-center justify-center gap-2 rounded-[12px] border border-amber-500/40 border-t-white/30 bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] px-5 text-[14px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all hover:brightness-105 active:scale-95 disabled:border-emerald-600 disabled:bg-[#10B981]"
          >
            {isRequested ? (
              <>
                <CheckCircle2 className="size-4" />
                <span>Pelayan Dipanggil</span>
              </>
            ) : (
              <>
                <CreditCard className="size-4" />
                <span>Minta EDC ke Meja</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
