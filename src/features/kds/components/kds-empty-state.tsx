"use client";

import Image from "next/image";
import Link from "next/link";
import { useKds } from "../kds-context";

export function KdsEmptyState() {
  const { addNewOrder } = useKds();

  return (
    <div className="flex flex-1 flex-col items-center justify-center p-8 select-none">
      {/* 1. Illustration Card (180x180) */}
      <div className="relative size-[180px] shrink-0 overflow-hidden rounded-[24px] border border-[#F4F4F5] bg-white shadow-[0_4px_16px_rgba(0,0,0,0.04),0_1px_3px_rgba(0,0,0,0.02)] dark:border-zinc-800 dark:bg-zinc-900">
        <Image
          src="/images/kds-empty-cloche.png"
          alt="Tidak Ada Pesanan Aktif"
          fill
          unoptimized
          className="object-cover"
        />
      </div>

      {/* 2. Headline & Subtitle */}
      <div className="mt-6 text-center">
        <h2 className="text-[20px] font-semibold text-[#09090B] dark:text-zinc-100">
          Tidak Ada Pesanan Aktif
        </h2>
        <p className="mt-1 max-w-[420px] text-[13px] text-[#71717A] dark:text-zinc-400">
          Pesanan baru dari kasir atau pemesanan mandiri meja akan otomatis muncul di sini.
        </p>
      </div>

      {/* 3. Action Button Group (Apple Zen Empty State in Figma) */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
        {/* Btn Periksa Tiket (h=31px, rounded-[10px], px-4, bg-[#09090B]) */}
        <button
          type="button"
          onClick={addNewOrder}
          className="flex h-[31px] cursor-pointer items-center gap-1.5 rounded-[10px] bg-[#09090B] px-4 text-xs font-semibold text-white shadow-xs transition hover:opacity-90 active:scale-95 dark:bg-zinc-100 dark:text-zinc-900"
        >
          <span>Periksa Tiket Baru</span>
          <span className="text-[11px] font-medium text-white/90 dark:text-zinc-700">↵</span>
        </button>

        {/* Btn Riwayat (h=33px, rounded-[10px], border border-[#E4E4E7], px-3.5) */}
        <Link
          href="/pos/transaksi"
          className="flex h-[33px] items-center gap-1.5 rounded-[10px] border border-[#E4E4E7] bg-white px-3.5 text-xs font-semibold text-[#09090B] shadow-2xs transition hover:bg-zinc-50 active:scale-95 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <span>Lihat Riwayat Selesai</span>
          <span className="text-[11px] font-medium text-[#71717A] dark:text-zinc-400">⌘H</span>
        </Link>
      </div>
    </div>
  );
}
