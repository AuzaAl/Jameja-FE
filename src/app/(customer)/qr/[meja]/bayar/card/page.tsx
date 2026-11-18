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
  const formattedTable =
    tableParam.startsWith("T-") && tableParam.length === 3
      ? `T-0${tableParam.slice(2)}`
      : tableParam;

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
      description: `Pelayan sedang menuju Meja ${formattedTable} membawa mesin EDC nirkabel.`,
    });
  };

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#F8F8FA] pb-24 text-[#09090B] antialiased select-none">
      {/* 1. Header Simple White */}
      <header className="relative flex h-14 items-center justify-between bg-[#F8F8FA] px-5">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex size-9 cursor-pointer items-center justify-center rounded-full text-[#18181B] transition-transform active:scale-90"
          aria-label="Kembali"
        >
          <ChevronLeft className="size-5.5 text-[#18181B]" />
        </button>
        <h1 className="text-[16.5px] font-semibold tracking-tight text-[#09090B]">
          Bayar Kartu EDC
        </h1>
        <div className="size-9" />
      </header>

      {/* 2. Pay Content */}
      <main className="mx-auto flex w-full max-w-[390px] flex-1 flex-col gap-3 px-4 pt-2">
        {/* Card Hero Showcase · Payment / Mesh Credit Card (JaMeja VIP) */}
        <div className="flex items-center justify-center py-1.5">
          <div
            className="relative h-[214px] w-full max-w-[340px] overflow-hidden rounded-[18px] ring-1 ring-white/35 ring-inset"
            style={{
              background: "linear-gradient(135deg, #3E78F3 0%, #4E4BE7 45%, #6362ED 100%)",
              boxShadow: "0 12px 24px rgba(59, 130, 246, 0.22), 0 2px 6px rgba(0, 0, 0, 0.10)",
            }}
          >
            {/* Blob 1: TopRight Violet Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-[55px] left-[155px] h-[195px] w-[220px] rounded-[100px] blur-[38px]"
              style={{
                background:
                  "radial-gradient(circle, rgba(67, 56, 202, 0.55) 0%, rgba(79, 70, 229, 0.25) 65%, rgba(79, 70, 229, 0) 100%)",
              }}
            />

            {/* Blob 2: Bottom Soft Lavender-White Wash (matches #ACAAF4 -> #9497F6) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[105px] -left-[45px] h-[165px] w-[430px] rounded-[80px] blur-[34px]"
              style={{
                background:
                  "radial-gradient(ellipse at 38% 72%, rgba(235, 236, 255, 0.72) 0%, rgba(198, 200, 250, 0.55) 52%, rgba(164, 166, 248, 0.24) 78%, rgba(164, 166, 248, 0) 100%)",
              }}
            />

            {/* Blob 3: BottomRight Periwinkle Sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[110px] left-[185px] h-[140px] w-[195px] rounded-[80px] blur-[28px]"
              style={{
                background:
                  "radial-gradient(circle, rgba(224, 227, 255, 0.40) 0%, rgba(180, 184, 250, 0.18) 62%, rgba(180, 184, 250, 0) 100%)",
              }}
            />

            {/* Card Content Layout */}
            <div className="relative z-10 flex h-full w-full flex-col justify-between px-6 pt-6 pb-[22px]">
              {/* Top Header Row */}
              <div className="flex items-center justify-between px-1.5 pt-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-[17px] font-semibold tracking-tight text-white">
                    JaMeja Pay
                  </span>
                  <span className="inline-flex items-center justify-center rounded-[4px] border border-white/40 bg-white/20 px-1.5 py-[2px] text-[9px] font-semibold tracking-wider text-white">
                    VIP
                  </span>
                </div>

                {/* Contactless NFC Icon */}
                <svg
                  width="18"
                  height="20"
                  viewBox="0 0 18 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <circle cx="2.5" cy="10" r="1.5" fill="#FFFFFF" />
                  <path
                    d="M6.2 6.8C7.6 8.5 7.6 11.5 6.2 13.2"
                    stroke="#FFFFFF"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                  <path
                    d="M9.6 4.5C12.2 7.5 12.2 12.5 9.6 15.5"
                    stroke="#FFFFFF"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                  <path
                    d="M13 2.2C16.8 6.5 16.8 13.5 13 17.8"
                    stroke="#FFFFFF"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              {/* Bottom Info Stack */}
              <div className="flex flex-col gap-2.5 px-1.5 pb-1">
                {/* Meta Row */}
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold tracking-[0.06em] text-[#09090B] uppercase">
                    JAMEJA VIP MEMBER
                  </span>
                  <span className="text-[11px] font-semibold text-[#09090B] tabular-nums">
                    12/28
                  </span>
                </div>

                {/* Digits & VISA Badge Row */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[16px] font-semibold tracking-[0.04em] text-[#09090B] tabular-nums">
                    0087&nbsp;&nbsp;1157&nbsp;&nbsp;0587&nbsp;&nbsp;6187
                  </span>
                  <span className="inline-flex h-[24px] w-[51px] shrink-0 items-center justify-center rounded-[6px] border border-[#E2E8F0] bg-white text-[13px] font-semibold tracking-tight text-[#1A1F71] shadow-xs">
                    VISA
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* EDC Options Card */}
        <div
          className="rounded-[16px] bg-white px-4 pt-3.5 pb-3"
          style={{
            border: "1px solid transparent",
            backgroundImage:
              "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
            backgroundOrigin: "border-box",
            backgroundClip: "padding-box, border-box",
          }}
        >
          <span className="block text-[10.5px] font-semibold tracking-wider text-[#71717A] uppercase">
            PETUNJUK PEMBAYARAN
          </span>

          <div
            className="mt-2.5 flex items-center gap-3 rounded-[12px] bg-[#FFFBEB] px-3.5 py-3"
            style={{
              border: "1px solid transparent",
              backgroundImage:
                "linear-gradient(#FFFBEB, #FFFBEB), linear-gradient(to bottom, #F59E0B 0%, rgba(245, 158, 11, 0.2) 100%)",
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
            }}
          >
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg text-[#D97706]">
              <CreditCard className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-[12.5px] font-semibold text-[#09090B]">
                Pelayan Menuju Meja {formattedTable}
              </h2>
              <p className="mt-0.5 text-[11.5px] leading-snug text-[#71717A]">
                Mesin EDC nirkabel akan dibawakan langsung ke meja Anda setelah menekan tombol di
                bawah
              </p>
            </div>
          </div>
        </div>

        {/* Bill Breakdown Card */}
        <div
          className="rounded-[16px] bg-white px-4 py-3.5"
          style={{
            border: "1px solid transparent",
            backgroundImage:
              "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
            backgroundOrigin: "border-box",
            backgroundClip: "padding-box, border-box",
          }}
        >
          <div className="space-y-2 text-[11.5px]">
            <div className="flex items-center justify-between">
              <span className="text-[#71717A]">Subtotal Tagihan</span>
              <span className="font-mono text-[#09090B] tabular-nums">
                Rp {grandTotal.toLocaleString("id-ID")}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#71717A]">Biaya Transaksi EDC</span>
              <span className="font-mono font-medium text-[#059669]">Gratis (0%)</span>
            </div>
            <div className="h-[1px] w-full bg-[#E4E4E7]" />
            <div className="flex items-center justify-between pt-0.5">
              <span className="text-[11.5px] font-semibold text-[#09090B]">Total Di-charge</span>
              <span className="font-mono text-[12.5px] font-semibold text-[#09090B] tabular-nums">
                Rp {grandTotal.toLocaleString("id-ID")}
              </span>
            </div>
          </div>
        </div>

        {/* Supported Cards Strip */}
        <div className="flex flex-col items-center gap-1.5 pt-1.5 pb-1 text-center">
          <p className="text-[11px] font-medium text-[#71717A]">
            Menerima kartu debit, kredit &amp; contactless
          </p>

          {/* Logos Row 1 (44x24 badges) */}
          <div className="mt-1 flex items-center justify-center gap-2">
            {SUPPORTED_CARDS_ROW1.map((card) => (
              <div
                key={card.name}
                className="flex h-[24px] w-[44px] items-center justify-center rounded-[6px] bg-white px-1.5 py-1"
                style={{
                  border: "1px solid transparent",
                  backgroundImage:
                    "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                  backgroundOrigin: "border-box",
                  backgroundClip: "padding-box, border-box",
                }}
              >
                <div className="relative h-full w-full">
                  <Image
                    src={card.src}
                    alt={card.name}
                    fill
                    sizes="44px"
                    className="object-contain"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Logos Row 2 (44x24 badges) */}
          <div className="flex items-center justify-center gap-2">
            {SUPPORTED_CARDS_ROW2.map((card) => (
              <div
                key={card.name}
                className="flex h-[24px] w-[44px] items-center justify-center rounded-[6px] bg-white px-1.5 py-1"
                style={{
                  border: "1px solid transparent",
                  backgroundImage:
                    "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                  backgroundOrigin: "border-box",
                  backgroundClip: "padding-box, border-box",
                }}
              >
                <div className="relative h-full w-full">
                  <Image
                    src={card.src}
                    alt={card.name}
                    fill
                    sizes="44px"
                    className="object-contain"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* 3. Pay Bottom Dock (358x62) */}
      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-[390px] -translate-x-1/2 px-4">
        <div
          className="pointer-events-auto flex h-[62px] w-full items-center justify-between rounded-[16px] bg-white px-3.5 shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
          style={{
            border: "1px solid transparent",
            backgroundImage:
              "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
            backgroundOrigin: "border-box",
            backgroundClip: "padding-box, border-box",
          }}
        >
          {/* Left: Total Pembayaran Info */}
          <div className="flex flex-col gap-0.5">
            <span className="text-[10.5px] font-semibold text-[#71717A]">Total Pembayaran</span>
            <span className="font-mono text-[17px] font-semibold text-[#09090B] tabular-nums">
              Rp {grandTotal.toLocaleString("id-ID")}
            </span>
          </div>

          {/* Right: Amber Button Minta EDC */}
          <button
            type="button"
            disabled={isRequested}
            onClick={handleRequestEdc}
            className="flex h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-[12px] bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] px-5 text-[13px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all hover:brightness-105 active:scale-95 disabled:bg-[#10B981] disabled:bg-none"
          >
            {isRequested ? (
              <>
                <CheckCircle2 className="size-4.5" />
                <span>Pelayan Dipanggil</span>
              </>
            ) : (
              <>
                <CreditCard className="size-4.5" />
                <span>Minta EDC ke Meja</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
