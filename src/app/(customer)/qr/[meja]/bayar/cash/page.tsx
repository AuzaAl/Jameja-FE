"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useRouter, useParams } from "next/navigation";
import { ChevronLeft, ArrowRight } from "lucide-react";

import { useCustomerStore } from "@/features/customer/store/customer-store";

export default function CashPaymentPage() {
  const router = useRouter();
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-4";

  const { cart, batches, activeVoucher, getConsolidatedSubtotal } = useCustomerStore();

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

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] text-[#09090B] antialiased">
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
        <h1 className="text-[16.5px] font-semibold text-[#09090B]">Bayar Tunai</h1>
        <div className="size-9" />
      </header>

      {/* 2. Main Content Canvas */}
      <main className="flex flex-1 flex-col items-center justify-center gap-3 px-6 pt-4 pb-6">
        {/* Cat Chef Mascot Halo (154x154) with 185x185 Mascot centered (-15.5px offset) */}
        <div className="relative flex size-[154px] shrink-0 items-center justify-center select-none">
          <div className="relative size-[185px] shrink-0">
            <Image
              src="/images/cat-chef-cash.png"
              alt="Maskot Koki JaMeja Bayar Tunai"
              fill
              sizes="185px"
              priority
              className="object-contain"
            />
          </div>
        </div>

        {/* Cash Receipt Ticket Card */}
        <div className="relative w-full max-w-[342px] overflow-hidden rounded-[16px] border border-[#E4E4E7] bg-white shadow-2xs">
          {/* Receipt Header */}
          <div className="px-4.5 pt-4 pb-3 text-center">
            <span className="block text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
              TANDA TERIMA BAYAR TUNAI
            </span>
            <p className="mt-1 text-[12px] text-[#71717A]">Meja {tableParam} · Kasir Depan</p>
            <div className="mt-1 font-mono text-[26px] font-semibold text-[#09090B] tabular-nums">
              Rp {grandTotal.toLocaleString("id-ID")}
            </div>
          </div>

          {/* Notch Divider Row */}
          <div className="relative flex items-center py-1">
            <div className="-ml-2 size-4 rounded-full border-r border-[#E4E4E7] bg-[#FAFAFA]" />
            <div className="mx-2 flex-1 border-b border-dashed border-[#E4E4E7]" />
            <div className="-mr-2 size-4 rounded-full border-l border-[#E4E4E7] bg-[#FAFAFA]" />
          </div>

          {/* Receipt Body */}
          <div className="space-y-2 px-4.5 pt-2 pb-4 text-[12px]">
            <div className="flex items-center justify-between">
              <span className="text-[#71717A]">No. Tagihan</span>
              <span className="font-mono font-semibold text-[#09090B]">#JM-9021-T04</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#71717A]">Waktu Order</span>
              <span className="text-[#71717A]">28 Apr 2026, 13:42 WIB</span>
            </div>

            <div className="border-t border-[#F4F4F5] pt-3" />

            {/* Thermal Barcode Graphic */}
            <div className="flex flex-col items-center justify-center pt-1">
              <div className="relative h-9 w-[240px]">
                <Image
                  src="/images/thermal-barcode.svg"
                  alt="Barcode Tagihan Kasir"
                  fill
                  className="object-contain"
                />
              </div>
              <span className="mt-2 font-mono text-[12px] font-semibold tracking-widest text-[#09090B]">
                JM-2026-0428-T04
              </span>
              <p className="mt-1 text-center text-[11.5px] text-[#71717A]">
                Tunjukkan kode ini ke kasir depan untuk validasi transaksi
              </p>
            </div>
          </div>

          {/* Scalloped Tear Edge */}
          <div className="w-full overflow-hidden leading-none">
            <svg
              className="w-full text-white"
              height="8"
              viewBox="0 0 342 8"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="none"
            >
              <path
                d="M0 0C6.333 10.667 12.667 10.667 19 0C25.333 10.667 31.667 10.667 38 0C44.333 10.667 50.667 10.667 57 0C63.333 10.667 69.667 10.667 76 0C82.333 10.667 88.667 10.667 95 0C101.333 10.667 107.667 10.667 114 0C120.333 10.667 126.667 10.667 133 0C139.333 10.667 145.667 10.667 152 0C158.333 10.667 164.667 10.667 171 0C177.333 10.667 183.667 10.667 190 0C196.333 10.667 202.667 10.667 209 0C215.333 10.667 221.667 10.667 228 0C234.333 10.667 240.667 10.667 247 0C253.333 10.667 259.667 10.667 266 0C272.333 10.667 278.667 10.667 285 0C291.333 10.667 297.667 10.667 304 0C310.333 10.667 316.667 10.667 323 0C329.333 10.667 335.667 10.667 342 0L342 0L0 0Z"
                fill="#FFFFFF"
              />
              <path
                d="M0 0C6.333 10.667 12.667 10.667 19 0C25.333 10.667 31.667 10.667 38 0C44.333 10.667 50.667 10.667 57 0C63.333 10.667 69.667 10.667 76 0C82.333 10.667 88.667 10.667 95 0C101.333 10.667 107.667 10.667 114 0C120.333 10.667 126.667 10.667 133 0C139.333 10.667 145.667 10.667 152 0C158.333 10.667 164.667 10.667 171 0C177.333 10.667 183.667 10.667 190 0C196.333 10.667 202.667 10.667 209 0C215.333 10.667 221.667 10.667 228 0C234.333 10.667 240.667 10.667 247 0C253.333 10.667 259.667 10.667 266 0C272.333 10.667 278.667 10.667 285 0C291.333 10.667 297.667 10.667 304 0C310.333 10.667 316.667 10.667 323 0C329.333 10.667 335.667 10.667 342 0"
                fill="none"
                stroke="#E4E4E7"
                strokeWidth="1"
              />
            </svg>
          </div>
        </div>
      </main>

      {/* 3. Bottom Link Dock */}
      <footer className="pt-2 pb-6 text-center">
        <Link
          href={`/qr/${tableParam}/bill` as Route}
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#71717A] transition-colors hover:text-[#09090B]"
        >
          <span>Ganti Metode Pembayaran Lain</span>
          <ArrowRight className="size-3 text-[#71717A]" />
        </Link>
      </footer>
    </div>
  );
}
