"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { ArrowRight, ChevronLeft } from "lucide-react";
import { useQrRoute } from "../qr-context";

interface EmptyCartViewProps {
  tableParam?: string;
}

export function EmptyCartView({ tableParam = "" }: EmptyCartViewProps) {
  const qrRoute = useQrRoute(tableParam);
  const menuHref = qrRoute.buildPath("menu") as Route;

  return (
    <div className="relative flex min-h-dvh flex-col justify-between bg-[#FAFAFA] text-[#09090B] antialiased">
      <header className="relative flex h-14 items-center justify-between bg-white px-4">
        <Link
          href={menuHref}
          className="flex size-9 items-center justify-center rounded-full text-[#09090B] transition-transform active:scale-90"
          aria-label="Kembali ke Menu"
        >
          <ChevronLeft className="size-6 text-[#09090B]" />
        </Link>
        <h1 className="text-[17px] font-semibold text-[#09090B]">Keranjang</h1>
        <div className="size-9" />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 pt-10 pb-[70px] text-center">
        <div className="relative flex size-[160px] shrink-0 items-center justify-center select-none">
          <div className="relative size-[176px] shrink-0">
            <Image
              src="/images/cat-chef-empty.png"
              alt="Keranjang Kosong"
              fill
              priority
              sizes="176px"
              className="object-contain"
            />
          </div>
        </div>

        <div className="max-w-[320px]">
          <h2 className="text-[20px] font-semibold tracking-tight text-[#09090B]">
            Keranjang Masih Kosong
          </h2>
          <p className="mt-2 text-[13.5px] leading-relaxed text-[#71717A]">
            Pilih hidangan dan minuman dari daftar menu untuk mulai memesan.
          </p>
        </div>
      </main>

      <footer className="flex justify-center pt-4 pb-10">
        <Link
          href={menuHref}
          className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-[#71717A] transition-colors hover:text-[#09090B] active:scale-95"
        >
          <span>Jelajahi Menu Utama</span>
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </footer>
    </div>
  );
}
