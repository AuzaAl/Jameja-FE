"use client";

import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useParams, useSearchParams } from "next/navigation";

function ExpiredContent({ defaultTable = "T-4" }: { defaultTable?: string }) {
  const params = useParams();
  const searchParams = useSearchParams();
  const tableParam = (params?.meja as string) || searchParams.get("meja") || defaultTable;

  const formattedTable =
    tableParam.startsWith("T-") && tableParam.length === 3
      ? `T-0${tableParam.slice(2)}`
      : tableParam;

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAFAFA]">
      {/* Header Simple White */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-[#FAFAFA] px-4">
        {/* Left Spacer to keep title centered (no back button since session ended) */}
        <div className="size-9" />

        <h1 className="text-[16.5px] font-semibold tracking-tight text-[#09090B]">
          Selesai Bersantap
        </h1>

        {/* Right Spacer */}
        <div className="size-9" />
      </header>

      {/* Expired Canvas Body */}
      <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 pt-10 pb-[70px]">
        {/* Cat Chef Halo (160x160) with 187x187 Mascot centered (-13.5px offset) */}
        <div className="relative flex size-[160px] shrink-0 items-center justify-center select-none">
          <div className="relative size-[187px] shrink-0">
            <Image
              src="/images/cat-chef-waving.png"
              alt="Terima Kasih Sudah Bersantap"
              fill
              sizes="187px"
              priority
              className="object-contain select-none"
            />
          </div>
        </div>

        {/* Title Stack */}
        <div className="max-w-[342px] space-y-2 text-center">
          <h2 className="text-[20px] font-semibold tracking-tight text-[#09090B]">
            Terima Kasih Sudah Bersantap
          </h2>
          <p className="text-[13.5px] leading-relaxed font-normal text-[#71717A]">
            Sesi Meja {formattedTable} telah ditutup oleh kasir. Silakan scan ulang kode QR di meja
            bila ingin memesan kembali.
          </p>
        </div>
      </main>

      {/* Bottom Link Dock */}
      <footer className="pt-4 pb-8 text-center">
        <Link
          href={`/qr/${tableParam}/bayar/success` as Route}
          className="text-[12px] font-medium text-[#71717A] transition-colors hover:text-[#09090B] active:opacity-70"
        >
          Lihat E-Struk Terakhir
        </Link>
      </footer>
    </div>
  );
}

export default function QrExpiredPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#FAFAFA]" />}>
      <ExpiredContent />
    </Suspense>
  );
}
