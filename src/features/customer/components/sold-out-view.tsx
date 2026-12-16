"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { useQrRoute } from "@/features/customer/qr-context";

export interface SoldOutViewProps {
  tableId?: string;
}

export function SoldOutView({ tableId = "" }: SoldOutViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const qrRoute = useQrRoute(tableId);
  const itemName = searchParams.get("item");

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] text-[#09090B] antialiased">
      <header className="flex h-14 items-center justify-between border-b border-zinc-200/80 bg-white px-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex size-9 items-center justify-center rounded-xl text-zinc-700"
          aria-label="Kembali"
        >
          <ChevronLeft className="size-5" />
        </button>
        <h1 className="text-[16px] font-semibold tracking-tight text-[#09090B]">Stok Menu</h1>
        <div className="size-9" />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-5 px-6 pb-16 text-center">
        <div className="relative size-[120px] shrink-0 select-none">
          <Image
            src="/images/cat-chef-empty-pot.png"
            alt="Stok Habis di Dapur"
            fill
            sizes="120px"
            priority
            className="object-contain"
          />
        </div>

        <div className="space-y-1.5">
          <p className="text-[12px] font-medium text-[#71717A]">Stok Habis di Dapur</p>
          <h2 className="text-[18px] font-semibold tracking-tight text-[#09090B]">
            Hidangan Baru Saja Habis
          </h2>
          <p className="mx-auto max-w-[300px] text-[13px] leading-relaxed text-[#52525B]">
            {itemName
              ? `${itemName} baru saja habis di dapur sebelum pesananmu terkirim. Silakan pilih menu lain yang tersedia.`
              : "Salah satu menu di keranjangmu baru saja habis di dapur sebelum pesanan terkirim. Silakan periksa kembali keranjangmu."}
          </p>
        </div>

        <Link
          href={qrRoute.buildPath("cart") as Route}
          onClick={(e) => {
            if (window.history.length > 1) {
              e.preventDefault();
              router.back();
            }
          }}
          className="border-specular-neutral inline-flex h-10 items-center justify-center rounded-xl bg-white px-5 text-[13px] font-semibold whitespace-nowrap text-[#09090B] shadow-2xs transition hover:bg-zinc-50 active:scale-98"
        >
          Kembali ke Keranjang
        </Link>
      </main>
    </div>
  );
}
