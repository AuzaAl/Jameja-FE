"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useParams, useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

export default function TableSoldOutGuardCheckoutPage() {
  const router = useRouter();
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-4";

  return (
    <div className="relative min-h-dvh bg-[#FAFAFA] text-[#09090B]">
      {/* 1. Screen 4 Underlay (Cart View under dimmed overlay) */}
      <div className="pointer-events-none select-none" aria-hidden="true">
        {/* Header Underlay */}
        <header className="flex h-14 items-center justify-between border-b border-zinc-200/80 bg-white px-4">
          <div className="flex size-9 items-center justify-center rounded-xl text-zinc-700">
            <ChevronLeft className="size-5" />
          </div>
          <h1 className="text-[16px] font-semibold tracking-tight text-[#09090B]">Keranjang</h1>
          <div className="size-9" />
        </header>

        {/* Dummy Cart Items underlay */}
        <main className="space-y-3 p-4">
          {/* Item 1 */}
          <div className="flex h-[62px] items-center justify-between rounded-[14px] border border-zinc-200/80 bg-white px-3.5 shadow-2xs">
            <div className="space-y-0.5">
              <span className="text-[13.5px] font-semibold text-[#09090B]">
                Butter Chicken Masala
              </span>
              <p className="text-[11.5px] text-zinc-500">Rp 116.000</p>
            </div>
            <span className="rounded-full bg-[#F4F4F5] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#09090B]">
              x2
            </span>
          </div>

          {/* Item 2 */}
          <div className="flex h-[62px] items-center justify-between rounded-[14px] border border-zinc-200/80 bg-white px-3.5 shadow-2xs">
            <div className="space-y-0.5">
              <span className="text-[13.5px] font-semibold text-[#09090B]">Garlic Butter Naan</span>
              <p className="text-[11.5px] text-zinc-500">Rp 18.000</p>
            </div>
            <span className="rounded-full bg-[#F4F4F5] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#09090B]">
              x1
            </span>
          </div>

          {/* Item 3 */}
          <div className="flex h-[62px] items-center justify-between rounded-[14px] border border-zinc-200/80 bg-white px-3.5 shadow-2xs">
            <div className="space-y-0.5">
              <span className="text-[13.5px] font-semibold text-[#09090B]">Mango Lassi Dingin</span>
              <p className="text-[11.5px] text-zinc-500">Rp 22.000</p>
            </div>
            <span className="rounded-full bg-[#F4F4F5] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#09090B]">
              x1
            </span>
          </div>
        </main>
      </div>

      {/* 2. Backdrop Overlay (Dimmed background) */}
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]">
        {/* 3. Sold-Out Dialog Container (342px, radius 28px) */}
        <div
          className="flex w-full max-w-[342px] animate-in flex-col items-center gap-4 rounded-[28px] bg-white px-[22px] py-[28px] text-center shadow-2xl duration-200 zoom-in-95"
          style={{
            border: "1px solid transparent",
            backgroundImage:
              "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
            backgroundOrigin: "border-box",
            backgroundClip: "padding-box, border-box",
          }}
        >
          {/* Cat Chef Mascot Looking into Empty Pot (110x110) */}
          <div className="relative size-[110px] shrink-0 select-none">
            <Image
              src="/images/cat-chef-empty-pot.png"
              alt="Stok Habis di Dapur"
              fill
              sizes="110px"
              priority
              className="object-contain"
            />
          </div>

          {/* Badge Pill */}
          <div className="inline-flex items-center justify-center rounded-[6px] bg-[#F4F4F5] px-2.5 py-1 text-[11.5px] font-semibold text-[#3F3F46]">
            Stok Habis di Dapur
          </div>

          {/* Title Stack */}
          <div className="space-y-1.5">
            <h2 className="text-[17px] font-semibold tracking-tight text-[#09090B]">
              Wah, Hidangan Baru Saja Habis!
            </h2>
            <p className="mx-auto max-w-[296px] text-[12.5px] leading-relaxed text-[#52525B]">
              Butter Chicken Masala baru saja ludes di dapur sebelum pesananmu terkirim. Tenang,
              masih banyak menu lezat lainnya!
            </p>
          </div>

          {/* Action: Tutup & Kembali ke Keranjang */}
          <div className="pt-1">
            <Link
              href={`/qr/${tableParam}/cart` as Route}
              onClick={(e) => {
                if (window.history.length > 1) {
                  e.preventDefault();
                  router.back();
                }
              }}
              className="text-[12.5px] font-medium text-[#71717A] underline underline-offset-4 transition-colors hover:text-[#09090B]"
            >
              Tutup &amp; Kembali ke Keranjang
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
