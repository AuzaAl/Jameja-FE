"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useSearchParams } from "next/navigation";

export interface ExpiredViewProps {
  tableId?: string;
}

export function ExpiredView({ tableId }: ExpiredViewProps) {
  const searchParams = useSearchParams();
  const resolvedTable = tableId || searchParams.get("meja") || "T-4";

  const formattedTable =
    resolvedTable.startsWith("T-") && resolvedTable.length === 3
      ? `T-0${resolvedTable.slice(2)}`
      : resolvedTable;

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAFAFA]">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-[#FAFAFA] px-4">
        <div className="size-9" />
        <h1 className="text-[16.5px] font-semibold tracking-tight text-[#09090B]">
          Selesai Bersantap
        </h1>
        <div className="size-9" />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 pt-10 pb-[70px]">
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

      <footer className="pt-4 pb-8 text-center">
        <Link
          href={`/qr/${resolvedTable}/bayar/success` as Route}
          className="text-[12px] font-medium text-[#71717A] transition-colors hover:text-[#09090B] active:opacity-70"
        >
          Lihat E-Struk Terakhir
        </Link>
      </footer>
    </div>
  );
}
