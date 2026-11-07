"use client";

import Link from "next/link";
import type { Route } from "next";
import { ArrowLeft, ShoppingBag, ArrowRight } from "lucide-react";

import { AmberButton } from "@/features/customer/components/amber-button";
import { HairlineDivider } from "@/features/customer/components/hairline-divider";

export default function StandaloneEmptyCartPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-[#FAFAFA] pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-200/80 bg-white px-4 py-3 shadow-2xs">
        <div className="flex items-center gap-3">
          <Link
            href={"/qr/T-4/menu" as Route}
            className="flex size-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 active:scale-95"
            aria-label="Kembali ke Menu"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <h1 className="text-[16px] font-semibold tracking-tight text-[#09090B]">
            Keranjang Pesanan
          </h1>
        </div>
        <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#78350F]">
          Meja T-4
        </span>
      </header>

      {/* Empty State Content */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-8">
        <div className="w-full rounded-2xl border border-zinc-200/80 bg-white p-6 text-center shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
          <div className="mx-auto flex size-20 items-center justify-center rounded-full border border-amber-200/60 bg-[#FFFBEB] text-[#F59E0B]">
            <ShoppingBag className="size-9" />
          </div>

          <h2 className="mt-4 text-[17px] font-semibold tracking-tight text-[#09090B]">
            Keranjang Anda Masih Kosong
          </h2>
          <p className="mt-1 text-[13px] text-zinc-500">
            Belum ada hidangan yang dipilih untuk Meja T-4. Pilih menu lezat favorit Anda!
          </p>

          <HairlineDivider className="my-5" />

          <div className="space-y-2">
            <span className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
              Rekomendasi Cepat Meja T-4:
            </span>
            <div className="flex flex-wrap justify-center gap-1.5">
              {["Butter Chicken Masala", "Garlic Butter Naan", "Mango Lassi Dingin"].map((rec) => (
                <Link
                  key={rec}
                  href={"/qr/T-4/menu" as Route}
                  className="rounded-full border border-zinc-200/80 bg-zinc-50 px-3 py-1.5 text-[12px] font-semibold text-zinc-700 transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B]"
                >
                  {rec}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Bottom CTA to Menu */}
      <div className="fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="flex h-[62px] w-full items-center justify-center rounded-2xl border border-zinc-200/80 bg-white p-2 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          <Link href={"/qr/T-4/menu" as Route} className="w-full">
            <AmberButton icon={<ArrowRight className="size-4" />}>Jelajahi Menu Utama</AmberButton>
          </Link>
        </div>
      </div>
    </div>
  );
}
