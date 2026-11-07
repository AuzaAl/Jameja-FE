"use client";

import Link from "next/link";
import type { Route } from "next";
import { RefreshCw, Clock, ChevronLeft } from "lucide-react";
import { HeaderDarkCard } from "@/features/customer/components/header-dark-card";
import { HairlineDivider } from "@/features/customer/components/hairline-divider";
import { AmberButton } from "@/features/customer/components/amber-button";

export default function StandaloneQrisWaitingPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-[#FAFAFA] pb-28">
      {/* Header Dark Card */}
      <HeaderDarkCard tableId="T-4" showSearch={false} />

      {/* Main Content */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-6">
        <div className="w-full space-y-4 rounded-2xl border border-zinc-200/80 bg-white p-5 text-center shadow-[0_4px_16px_rgba(0,0,0,0.03)]">
          {/* Pulsing Radar Badge */}
          <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-[#FEF3C7] text-[#F59E0B] shadow-inner ring-8 ring-[#FEF3C7]/60">
            <RefreshCw className="size-9 animate-spin" />
          </div>

          {/* Title Stack */}
          <h1 className="text-[18px] font-semibold tracking-tight text-[#09090B]">
            Menunggu Verifikasi Pembayaran...
          </h1>
          <p className="text-[12.5px] text-zinc-500">
            Gateway Bank Indonesia sedang memverifikasi pembayaran QRIS Anda.
          </p>

          {/* Countdown Pill */}
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#18181B] px-3.5 py-1.5 font-mono text-[12.5px] font-semibold text-[#F59E0B]">
            <Clock className="size-3.5" />
            <span>Sisa Waktu: 04:59</span>
          </div>

          {/* Auto-Sync Banner */}
          <div className="rounded-xl border border-emerald-200 bg-[#ECFDF5] p-3 text-left text-[12px] text-[#047857]">
            <span className="block font-semibold">Sinkronisasi Otomatis</span>
            <p className="mt-0.5 text-[11.5px] text-emerald-700">
              Sistem otomatis mengecek status tiap 3 detik. Jangan tutup halaman ini.
            </p>
          </div>

          <HairlineDivider />

          {/* Meta Box */}
          <div className="space-y-1 rounded-xl bg-[#F4F4F5] p-3 text-left text-[12px] text-zinc-600">
            <div className="flex justify-between">
              <span>Metode:</span>
              <strong className="text-[#09090B]">QRIS BCA Dinamis</strong>
            </div>
            <div className="flex justify-between">
              <span>ID Transaksi:</span>
              <span className="font-mono text-[#09090B]">JAM-T4-9821</span>
            </div>
          </div>
        </div>
      </main>

      {/* Sticky Bottom Dock */}
      <div className="fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 space-y-2 px-4">
        <Link href={"/qr/T-4/bayar/success" as Route} className="block w-full">
          <AmberButton icon={<RefreshCw className="size-4" />}>Cek Status Sekarang</AmberButton>
        </Link>
        <Link
          href={"/qr/T-4/bill" as Route}
          className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white text-[13px] font-semibold text-zinc-700 hover:bg-zinc-50"
        >
          <ChevronLeft className="size-4" />
          <span>Ganti Metode Pembayaran</span>
        </Link>
      </div>
    </div>
  );
}
