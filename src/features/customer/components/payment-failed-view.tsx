"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { ChevronLeft, RefreshCw, ArrowRight } from "lucide-react";

import { useQrRoute } from "@/features/customer/qr-context";

export interface PaymentFailedViewProps {
  tableId: string;
}

export function PaymentFailedView({ tableId }: PaymentFailedViewProps) {
  const router = useRouter();
  const qrRoute = useQrRoute(tableId);

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] text-[#09090B] antialiased">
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

      <main className="flex flex-1 flex-col items-center justify-center gap-5 px-6 pt-10 pb-[60px] text-center">
        <div className="relative size-[170px] shrink-0 select-none">
          <Image
            src="/images/cat-chef-failed.png"
            alt="Maskot Koki JaMeja Pembayaran Gagal"
            fill
            sizes="170px"
            priority
            className="object-contain"
          />
        </div>

        <div className="space-y-2">
          <p className="text-[12px] font-medium text-[#71717A]">
            Koneksi terputus atau waktu habis
          </p>
          <h2 className="text-[20px] font-semibold tracking-tight text-[#09090B]">
            Pembayaran Belum Berhasil
          </h2>
          <p className="mx-auto max-w-xs text-[13.5px] leading-relaxed text-[#71717A]">
            Saldo belum terpotong dari rekening Anda. Silakan coba kembali atau gunakan metode lain.
          </p>
        </div>

        <div>
          <Link
            href={qrRoute.buildPath("bayar") as Route}
            className="border-specular-neutral inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-white px-5 text-[13px] font-semibold whitespace-nowrap text-[#18181B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-98"
          >
            <RefreshCw className="size-3.5 text-[#18181B]" />
            <span>Coba Bayar Lagi</span>
          </Link>
        </div>
      </main>

      <footer className="pt-2 pb-6 text-center">
        <Link
          href={qrRoute.buildPath("bill") as Route}
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#71717A] transition-colors hover:text-[#09090B]"
        >
          <span>Ganti Metode Pembayaran Lain</span>
          <ArrowRight className="size-3 text-[#71717A]" />
        </Link>
      </footer>
    </div>
  );
}
