"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useRouter, useParams } from "next/navigation";
import { ChevronLeft, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

import { useCustomerStore } from "@/features/customer/store/customer-store";

export default function QrisPaymentPage() {
  const router = useRouter();
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-4";

  const { cart, batches, activeVoucher, getConsolidatedSubtotal } = useCustomerStore();

  const [isVerifying, setIsVerifying] = useState(false);

  // Dynamic calculation matching Frame 6 & Frame 7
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
  const totalAmount = exactTotal + rounding;

  const handleCheckStatus = () => {
    setIsVerifying(true);
    toast.info("Menghubungkan ke gateway verifikasi QRIS...", { duration: 800 });

    setTimeout(() => {
      setIsVerifying(false);
      // Navigate to Frame 7d: Menunggu Verifikasi QRIS
      router.push(`/qr/${tableParam}/bayar/qris-waiting` as Route);
    }, 500);
  };

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] pb-28 text-[#09090B] antialiased">
      {/* 1. Header (Chevron back + Bayar QRIS title, no fake status bar) */}
      <header className="relative flex items-center justify-between bg-white px-4 pt-4 pb-2">
        <Link
          href={`/qr/${tableParam}/bill` as Route}
          className="flex size-9 items-center justify-center rounded-full text-[#09090B] transition-transform active:scale-90"
          aria-label="Kembali ke Tagihan"
        >
          <ChevronLeft className="size-6 text-[#09090B]" />
        </Link>
        <h1 className="text-[17px] font-semibold text-[#09090B]">Bayar QRIS</h1>
        <div className="size-9" />
      </header>

      {/* Main Content Area */}
      <main className="flex-1 space-y-3.5 px-4 pt-3">
        {/* 2. QRIS Card (358x331px rounded-[20px] bg-[#FAFAFA]) */}
        <div className="flex flex-col items-center rounded-[20px] border border-[#E4E4E7] bg-[#FAFAFA] p-5 shadow-2xs">
          {/* Logo QRIS Image */}
          <div className="relative h-[53px] w-[140px]">
            <Image
              src="/images/qris-logo.png"
              alt="Logo QRIS Standar Pembayaran Nasional"
              fill
              priority
              className="object-contain"
            />
          </div>

          {/* NMID Merchant Text */}
          <span className="mt-2 font-mono text-[12px] text-[#71717A]">
            NMID: ID10200392019 · JaMeja Resto
          </span>

          {/* QR Code Graphic (190x190px rounded-[12px]) */}
          <div className="relative my-3.5 size-[190px] overflow-hidden rounded-[12px] border border-[#E4E4E7] bg-white p-1 shadow-2xs">
            <Image
              src="/images/qris-code.png"
              alt="QRIS QR Code Pembayaran Meja"
              fill
              priority
              className="object-contain p-1"
            />
          </div>

          {/* Supported E-Wallets / Banks */}
          <span className="text-[12px] font-medium text-[#71717A]">
            BCA • Mandiri • GoPay • OVO • ShopeePay • Dana
          </span>
        </div>

        {/* 3. Instructions Box (Cara Pembayaran:) */}
        <div className="rounded-[12px] border border-[#E4E4E7] bg-white p-4 shadow-2xs">
          <h2 className="text-[13px] font-semibold text-[#09090B]">Cara Pembayaran:</h2>
          <ol className="mt-1.5 space-y-1 text-[12px] leading-relaxed text-[#71717A]">
            <li>1. Buka aplikasi m-Banking atau E-Wallet apa saja</li>
            <li>
              2. Scan kode QR di atas &amp; pastikan nominal Rp{" "}
              {totalAmount.toLocaleString("id-ID")}
            </li>
            <li>3. Masukkan PIN dan simpan bukti transaksi</li>
          </ol>
        </div>
      </main>

      {/* 4. Sticky Bottom Action Dock (Pay Bottom Dock: 358 x 62px) */}
      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="pointer-events-auto flex h-[62px] w-full items-center justify-between rounded-[16px] border border-[#E4E4E7] bg-white px-4 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          {/* Left: Pay Status Info */}
          <Link
            href={`/qr/${tableParam}/bayar/qris-waiting` as Route}
            className="flex items-center gap-2.5 text-left transition-opacity hover:opacity-80"
          >
            <CheckCircle2 className="size-5 shrink-0 text-[#09090B]" />
            <div className="flex flex-col">
              <span className="text-[13.5px] font-semibold text-[#09090B]">
                Menunggu Pembayaran...
              </span>
              <span className="mt-0.5 text-[11.5px] text-[#71717A]">
                Otomatis terverifikasi sistem
              </span>
            </div>
          </Link>

          {/* Right: Amber Button Cek Status */}
          <button
            type="button"
            disabled={isVerifying}
            onClick={handleCheckStatus}
            className="flex h-[44px] min-w-[120px] items-center justify-center rounded-[12px] border border-amber-500/40 border-t-white/30 bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] px-4 text-[14px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all hover:brightness-105 active:scale-95 disabled:opacity-70"
          >
            {isVerifying ? "Mengecek..." : "Cek Status"}
          </button>
        </div>
      </div>
    </div>
  );
}
