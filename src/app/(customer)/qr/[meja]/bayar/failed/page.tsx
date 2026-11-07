"use client";

import Link from "next/link";
import type { Route } from "next";
import { useParams } from "next/navigation";
import { AlertTriangle, RefreshCw, ChevronLeft, Bell } from "lucide-react";

import { AmberButton } from "@/features/customer/components/amber-button";
import { HairlineDivider } from "@/features/customer/components/hairline-divider";

export default function PaymentFailedPage() {
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-4";

  return (
    <div className="flex min-h-dvh flex-col bg-white px-4 py-8">
      {/* Main Center Content */}
      <main className="flex flex-1 flex-col items-center justify-center text-center">
        {/* Rose Warning Badge */}
        <div className="flex size-20 animate-in items-center justify-center rounded-full bg-rose-50 text-rose-500 shadow-inner ring-8 ring-rose-50/60 duration-300 zoom-in-75">
          <AlertTriangle className="size-10" />
        </div>

        {/* Title Stack */}
        <h1 className="mt-5 text-[20px] font-semibold tracking-tight text-[#09090B]">
          Pembayaran Belum Berhasil
        </h1>
        <p className="mt-2 max-w-xs text-[13px] leading-relaxed text-zinc-600">
          Waktu pembayaran QRIS telah habis atau koneksi gateway perbankan timeout.
          <strong className="mt-1 block font-semibold text-[#09090B]">
            Saldo rekening Anda tidak terpotong.
          </strong>
        </p>

        <HairlineDivider className="my-6 max-w-xs" />

        {/* Meta Info */}
        <div className="w-full max-w-sm space-y-1.5 rounded-2xl border border-zinc-200/60 bg-[#F4F4F5] p-4 text-left text-[12.5px]">
          <div className="flex items-center justify-between">
            <span className="text-zinc-500">Nomor Meja</span>
            <span className="font-semibold text-[#09090B]">Meja {tableParam}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-zinc-500">Kendala</span>
            <span className="font-medium text-rose-600">Gateway Timeout / Expired</span>
          </div>
        </div>
      </main>

      {/* 3 Step Recovery Action Box */}
      <div className="mx-auto w-full max-w-sm space-y-2.5 pt-4">
        <Link href={`/qr/${tableParam}/bayar` as Route} className="block w-full">
          <AmberButton icon={<RefreshCw className="size-4" />}>Coba Bayar Lagi</AmberButton>
        </Link>

        <Link
          href={`/qr/${tableParam}/bill` as Route}
          className="flex h-12 w-full items-center justify-center gap-1.5 rounded-xl border border-zinc-300 bg-white text-[13.5px] font-semibold text-[#09090B] transition-colors hover:bg-zinc-50 active:scale-98"
        >
          <ChevronLeft className="size-4" />
          <span>Pilih Metode Pembayaran Lain</span>
        </Link>

        <div className="pt-2 text-center">
          <Link
            href={`/qr/${tableParam}/panggil` as Route}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-zinc-500 hover:text-[#F59E0B]"
          >
            <Bell className="size-3.5" />
            <span>Butuh bantuan? Panggil Pelayan ke Meja</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
