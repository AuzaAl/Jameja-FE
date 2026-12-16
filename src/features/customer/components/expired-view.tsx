"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useQrRoute } from "../qr-context";

export interface ExpiredViewProps {
  tableId?: string;
}

export function ExpiredView({ tableId }: ExpiredViewProps) {
  const qrRoute = useQrRoute(tableId);
  const tableLabel = qrRoute.tableCode;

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
          <div className="relative size-[176px] shrink-0">
            <Image
              src="/images/cat-chef-waving.png"
              alt="Terima Kasih Sudah Bersantap"
              fill
              sizes="176px"
              priority
              className="object-contain select-none"
            />
          </div>
        </div>

        <div className="max-w-[320px] space-y-2 text-center">
          <h2 className="text-[20px] font-semibold tracking-tight text-[#09090B]">
            Terima Kasih Sudah Bersantap
          </h2>
          <p className="text-[13.5px] leading-relaxed font-normal text-[#71717A]">
            Sesi Meja {tableLabel} telah berakhir. Silakan pindai ulang kode QR di meja bila ingin
            memesan kembali.
          </p>
        </div>
      </main>

      <footer className="pt-4 pb-8 text-center">
        <Link
          href={qrRoute.buildPath("bayar/success") as Route}
          className="text-[12px] font-medium text-[#71717A] transition-colors hover:text-[#09090B]"
        >
          Lihat Struk Terakhir
        </Link>
      </footer>
    </div>
  );
}
