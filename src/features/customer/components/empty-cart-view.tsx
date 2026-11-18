"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { ChevronLeft, ArrowRight } from "lucide-react";

interface EmptyCartViewProps {
  tableParam?: string;
}

export function EmptyCartView({ tableParam = "T-04" }: EmptyCartViewProps) {
  const menuHref = `/qr/${tableParam}/menu` as Route;

  return (
    <div className="relative flex min-h-dvh flex-col justify-between bg-[#FAFAFA] text-[#09090B] antialiased">
      {/* 1. Header (Chevron back + Keranjang title, without fake status bar) */}
      <header className="relative flex items-center justify-between bg-white px-4 pt-4 pb-2">
        <Link
          href={menuHref}
          className="flex size-9 items-center justify-center rounded-full text-[#09090B] transition-transform active:scale-90"
          aria-label="Kembali ke Menu"
        >
          <ChevronLeft className="size-6 text-[#09090B]" />
        </Link>
        <h1 className="text-[17px] font-semibold text-[#09090B]">Keranjang</h1>
        {/* Spacer for symmetrical centering */}
        <div className="size-9" />
      </header>

      {/* 2. Empty Canvas Body (Cat Chef Mascot + Title Stack) */}
      <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 pt-10 pb-[70px] text-center">
        {/* Cat Chef Halo (160x160) with 187x187 Mascot centered (-13.5px offset) */}
        <div className="relative flex size-[160px] shrink-0 items-center justify-center select-none">
          <div className="relative size-[187px] shrink-0 transition-transform duration-300 hover:scale-105">
            <Image
              src="/images/cat-chef-empty.png"
              alt="Mascot Kucing Koki JaMeja - Keranjang Kosong"
              fill
              priority
              sizes="187px"
              className="object-contain"
            />
          </div>
        </div>

        {/* Title Stack */}
        <div className="max-w-[342px]">
          <h2 className="text-[22px] font-semibold tracking-tight text-[#09090B]">
            Perut Masih Kosong?
          </h2>
          <p className="mt-2 text-[14px] leading-relaxed text-[#71717A]">
            Pilih aneka hidangan lezat JaMeja untuk santapan Anda.
          </p>
        </div>
      </main>

      {/* 3. Bottom Link Dock (Hyperlink CTA: Jelajahi Menu Utama ->) */}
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
