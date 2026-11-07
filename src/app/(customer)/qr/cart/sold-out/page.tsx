"use client";

import Link from "next/link";
import type { Route } from "next";
import { AlertCircle } from "lucide-react";
import { AmberButton } from "@/features/customer/components/amber-button";

export default function StandaloneSoldOutGuardPage() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-sm animate-in rounded-2xl bg-white p-6 text-center shadow-2xl duration-200 zoom-in-95">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-rose-100 text-rose-600">
          <AlertCircle className="size-8" />
        </div>
        <h1 className="mt-4 text-[18px] font-semibold text-[#09090B]">Stok Hidangan Habis</h1>
        <p className="mt-1.5 text-[13px] leading-normal text-zinc-600">
          Maaf, salah satu hidangan di keranjang Anda baru saja habis di dapur koki. Silakan periksa
          kembali keranjang Anda.
        </p>

        {/* Sold-out Item Card */}
        <div className="mt-4 flex items-center justify-between rounded-xl border border-zinc-200/60 bg-[#F4F4F5] p-3 text-left">
          <div>
            <span className="text-[13px] font-semibold text-[#09090B]">Butter Chicken Masala</span>
            <p className="text-[11px] text-zinc-500">2 Porsi • Rp 96.000</p>
          </div>
          <span className="rounded bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
            Habis
          </span>
        </div>

        <div className="mt-5">
          <Link href={"/qr/T-4/cart" as Route} className="block w-full">
            <AmberButton>Kembali ke Keranjang</AmberButton>
          </Link>
        </div>
      </div>
    </div>
  );
}
