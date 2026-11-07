"use client";

import Link from "next/link";
import type { Route } from "next";
import { Clock, QrCode, CheckCircle2 } from "lucide-react";
import { HeaderDarkCard } from "@/features/customer/components/header-dark-card";
import { HairlineDivider } from "@/features/customer/components/hairline-divider";
import { AmberButton } from "@/features/customer/components/amber-button";

export default function QrExpiredPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-[#FAFAFA] pb-24">
      {/* Header Dark Card */}
      <HeaderDarkCard tableId="T-4" showSearch={false} />

      {/* Main Expired Content */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-8">
        <div className="w-full rounded-2xl border border-zinc-200/80 bg-white p-6 text-center shadow-[0_4px_16px_rgba(0,0,0,0.03),inset_0_1px_0_rgba(255,255,255,0.8)]">
          {/* Illustration Circle */}
          <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-[#F4F4F5] text-zinc-500">
            <Clock className="size-10" />
          </div>

          {/* Title Stack */}
          <h1 className="mt-4 text-[18px] font-semibold tracking-tight text-[#09090B]">
            Sesi Meja T-4 Telah Berakhir
          </h1>
          <p className="mt-1 text-[13px] leading-normal text-zinc-500">
            Sesi pesanan untuk meja ini telah diselesaikan dan ditutup oleh kasir. Terima kasih
            telah menikmati hidangan di JaMeja.
          </p>

          <HairlineDivider className="my-5" />

          {/* Invoice Meta Box */}
          <div className="space-y-1.5 rounded-xl border border-zinc-200/60 bg-[#F4F4F5] p-3.5 text-left text-[12px]">
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">No. Tagihan Terakhir</span>
              <span className="font-mono font-semibold text-[#09090B]">INV-20261106-042</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">Waktu Ditutup</span>
              <span className="font-mono text-zinc-700">14:30 WIB</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">Status Meja</span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#10B981]">
                <CheckCircle2 className="size-3.5" />
                Lunas (Paid)
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Floating Bottom Dock */}
      <div className="fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="flex h-[62px] w-full items-center justify-center rounded-2xl border border-zinc-200/80 bg-white p-2 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          <Link href={"/qr/T-4/menu" as Route} className="w-full">
            <AmberButton icon={<QrCode className="size-4" />}>Scan Ulang QR Meja Baru</AmberButton>
          </Link>
        </div>
      </div>
    </div>
  );
}
