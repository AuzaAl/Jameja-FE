"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Clock, RefreshCw, QrCode, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

import { AmberButton } from "@/features/customer/components/amber-button";
import { useCustomerStore } from "@/features/customer/store/customer-store";

export default function QrisPaymentPage() {
  const router = useRouter();
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-4";

  const { getConsolidatedGrandTotal, markAsPaid } = useCustomerStore();

  const [timeLeft, setTimeLeft] = useState(14 * 60 + 59); // 14:59
  const [isChecking, setIsChecking] = useState(false);

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const grandTotal = getConsolidatedGrandTotal() > 0 ? getConsolidatedGrandTotal() : 183000;

  const handleCheckStatus = () => {
    setIsChecking(true);
    setTimeout(() => {
      setIsChecking(false);
      markAsPaid();
      toast.success("Pembayaran QRIS Berhasil Terverifikasi!");
      router.push(`/qr/${tableParam}/bayar/success` as Route);
    }, 1200);
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAFAFA] pb-28">
      {/* 1. Header Dark Card with Amount & Timer */}
      <div className="rounded-b-[24px] bg-[#09090B] px-5 pt-3 pb-6 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]">
        {/* iOS Status Bar */}
        <div className="flex items-center justify-between text-[11px] text-zinc-400">
          <span className="font-semibold tracking-tight">9:41</span>
          <span className="font-mono text-[10px] text-zinc-400">Meja {tableParam}</span>
        </div>

        {/* Nav Bar */}
        <div className="mt-3 flex items-center justify-between">
          <Link
            href={`/qr/${tableParam}/bill` as Route}
            className="flex size-9 items-center justify-center rounded-xl bg-[#18181B] text-zinc-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] transition-colors hover:text-white active:scale-95"
            aria-label="Kembali ke Tagihan"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <span className="text-[14px] font-semibold text-white">Pembayaran QRIS</span>
          <div className="flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-[#18181B] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#F59E0B]">
            <Clock className="size-3" />
            <span>{formatTimer(timeLeft)}</span>
          </div>
        </div>

        {/* Amount Box */}
        <div className="mt-4 text-center">
          <span className="text-[11.5px] font-medium tracking-wider text-zinc-400 uppercase">
            Total Tagihan Meja {tableParam}
          </span>
          <div className="mt-0.5 font-mono text-[24px] font-semibold tracking-tight text-white">
            Rp {grandTotal.toLocaleString("id-ID")}
          </div>
        </div>
      </div>

      {/* 2. Main QRIS Content */}
      <main className="flex-1 space-y-4 px-4 pt-4">
        {/* QR Code Presentation Card */}
        <div className="space-y-3.5 rounded-2xl border border-zinc-200/80 bg-white p-5 text-center shadow-[0_4px_16px_rgba(0,0,0,0.03)]">
          {/* QRIS Header Strip */}
          <div className="flex items-center justify-between border-b border-zinc-100 pb-2.5">
            <div className="flex items-center gap-1.5">
              <span className="rounded bg-rose-600 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                QRIS
              </span>
              <span className="text-[11.5px] font-semibold text-[#09090B]">
                Standar Pembayaran Nasional
              </span>
            </div>
            <span className="font-mono text-[10px] text-zinc-400">NMID: ID10200392019</span>
          </div>

          {/* QR Code Matrix Display */}
          <div className="mx-auto flex size-56 items-center justify-center rounded-2xl border-2 border-dashed border-zinc-200 bg-white p-2 shadow-inner">
            {/* Visual SVG QR Code Matrix */}
            <div className="relative flex size-full flex-col items-center justify-center rounded-xl border border-zinc-200/60 bg-zinc-50 p-4">
              <QrCode className="size-36 text-[#09090B]" strokeWidth={1.5} />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-[#09090B] shadow-2xs">
                  JaMeja
                </span>
              </div>
            </div>
          </div>

          {/* Supported Banks / Wallets Strip */}
          <div className="space-y-1">
            <span className="text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
              Menerima Semua Aplikasi Perbankan & E-Wallet:
            </span>
            <div className="flex flex-wrap justify-center gap-1.5 text-[11px] font-semibold text-zinc-700">
              <span className="rounded bg-zinc-100 px-2 py-0.5">BCA Mobile</span>
              <span className="rounded bg-zinc-100 px-2 py-0.5">Mandiri Livin</span>
              <span className="rounded bg-zinc-100 px-2 py-0.5">GoPay</span>
              <span className="rounded bg-zinc-100 px-2 py-0.5">OVO</span>
              <span className="rounded bg-zinc-100 px-2 py-0.5">ShopeePay</span>
              <span className="rounded bg-zinc-100 px-2 py-0.5">DANA</span>
            </div>
          </div>
        </div>

        {/* Live Auto-Sync Status Radar Banner (Screen 21) */}
        <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-[#ECFDF5] p-3.5 text-[12px] text-[#047857]">
          <RefreshCw className="size-4 shrink-0 animate-spin text-[#10B981]" />
          <div>
            <span className="font-semibold">Menunggu Verifikasi Gateway...</span>
            <p className="text-[11px] text-emerald-700">
              Sistem otomatis mengecek status pembayaran tiap 3 detik. Jangan tutup halaman ini.
            </p>
          </div>
        </div>

        {/* Step Guide Accordion */}
        <div className="space-y-2 rounded-2xl border border-zinc-200/80 bg-white p-4 text-[12px] shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
          <h3 className="font-semibold text-[#09090B]">Panduan Bayar QRIS:</h3>
          <ol className="list-decimal space-y-1 pl-4 text-zinc-600">
            <li>Buka aplikasi m-Banking atau e-wallet di ponsel Anda.</li>
            <li>Pindai matriks kode QRIS di atas.</li>
            <li>
              Periksa nama merchant:{" "}
              <strong className="font-semibold text-[#09090B]">JaMeja Resto</strong>.
            </li>
            <li>
              Konfirmasi nominal{" "}
              <strong className="font-mono font-semibold text-[#09090B]">
                Rp {grandTotal.toLocaleString("id-ID")}
              </strong>{" "}
              lalu masukkan PIN.
            </li>
          </ol>
        </div>
      </main>

      {/* 3. Sticky Bottom Action Dock */}
      <div className="fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t border-zinc-200/80 bg-white/95 px-4 pt-3 pb-5 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur-md">
        <AmberButton
          onClick={handleCheckStatus}
          disabled={isChecking}
          icon={
            isChecking ? (
              <RefreshCw className="size-4 animate-spin" />
            ) : (
              <CheckCircle2 className="size-4" />
            )
          }
        >
          {isChecking ? "Memverifikasi Gateway..." : "Saya Sudah Bayar (Cek Status)"}
        </AmberButton>
      </div>
    </div>
  );
}
