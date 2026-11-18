"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useRouter, useParams } from "next/navigation";
import { ChevronLeft, RefreshCw, ArrowRight } from "lucide-react";

export default function PaymentFailedPage() {
  const router = useRouter();
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-4";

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
        <h1 className="text-[16.5px] font-semibold text-[#09090B]">Pembayaran Gagal</h1>
        <div className="size-9" />
      </header>

      {/* 2. Main Content Canvas */}
      <main className="flex flex-1 flex-col items-center justify-center gap-[22px] px-6 pt-10 pb-[60px] text-center">
        {/* Cat Chef Mascot Halo (150x150) with 187x187 Mascot centered (-18.5px offset) */}
        <div className="relative flex size-[150px] shrink-0 items-center justify-center select-none">
          <div className="relative size-[187px] shrink-0">
            <Image
              src="/images/cat-chef-failed.png"
              alt="Maskot Koki JaMeja Pembayaran Gagal"
              fill
              sizes="187px"
              priority
              className="object-contain"
            />
          </div>
        </div>

        {/* Status Pill */}
        <div className="inline-flex items-center rounded-md border border-[#E4E4E7] bg-zinc-100/80 px-2.5 py-1 text-[11.5px] font-semibold text-[#3F3F46]">
          Koneksi Terputus · Timeout
        </div>

        {/* Title Stack */}
        <div className="space-y-2">
          <h2 className="text-[20px] font-semibold tracking-tight text-[#09090B]">
            Pembayaran Belum Berhasil
          </h2>
          <p className="mx-auto max-w-xs text-[13.5px] leading-relaxed text-[#71717A]">
            Saldo belum terpotong dari rekening Anda. Silakan coba kembali atau gunakan metode lain.
          </p>
        </div>

        {/* Ghost Button: Coba Bayar Lagi */}
        <div>
          <Link
            href={`/qr/${tableParam}/bayar` as Route}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4.5 text-[13px] font-semibold text-[#18181B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-98"
          >
            <RefreshCw className="size-3 text-[#18181B]" />
            <span>Coba Bayar Lagi</span>
          </Link>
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
