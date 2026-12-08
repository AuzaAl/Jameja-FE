"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { RefreshCw } from "lucide-react";

export interface DisplayEmptyStateProps {
  station: "kitchen" | "bar";
  mode: "order-baru" | "preparing" | "ready" | "history";
  onRefresh?: () => void;
}

const EMPTY_COPY: Record<
  "kitchen" | "bar",
  Record<
    "order-baru" | "preparing" | "ready" | "history",
    { title: string; description: string; imageSrc: string }
  >
> = {
  kitchen: {
    "order-baru": {
      title: "Tidak Ada Pesanan Baru",
      description:
        "Pesanan makanan dari kasir, waiter, dan QR meja akan otomatis masuk ke layar ini.",
      imageSrc: "/images/kds-empty-cloche.png",
    },
    preparing: {
      title: "Tidak Ada Masakan Diproses",
      description: "Seluruh pesanan dapur yang dimulai sudah berpindah ke tahap siap saji.",
      imageSrc: "/images/kds-empty-cloche.png",
    },
    ready: {
      title: "Belum Ada Hidangan Menunggu Runner",
      description: "Semua makanan yang siap saji telah diambil dan disajikan ke meja pelanggan.",
      imageSrc: "/images/kds-empty-cloche.png",
    },
    history: {
      title: "Belum Ada Riwayat Selesai Dapur",
      description:
        "Tiket makanan yang telah diserahkan dari tab Siap Diantar akan tercatat di sini.",
      imageSrc: "/images/cat-chef-empty-pot.png",
    },
  },
  bar: {
    "order-baru": {
      title: "Tidak Ada Antrean Minuman Baru",
      description: "Semua pesanan minuman dari kasir dan QR meja telah diproses ke stasiun racik.",
      imageSrc: "/images/cat-chef-waiting.png",
    },
    preparing: {
      title: "Semua Minuman Selesai Diracik",
      description: "Saat ini tidak ada minuman yang sedang dalam proses pembuatan barista.",
      imageSrc: "/images/cat-chef-waiting.png",
    },
    ready: {
      title: "Tidak Ada Minuman Menunggu Runner",
      description: "Semua minuman siap saji telah diambil runner untuk diantarkan ke meja tamu.",
      imageSrc: "/images/cat-chef-waiting.png",
    },
    history: {
      title: "Belum Ada Riwayat Selesai Bar",
      description: "Tiket minuman yang telah diserahkan dari tab Ready akan tercatat di sini.",
      imageSrc: "/images/cat-chef-waiting.png",
    },
  },
};

/**
 * Shared KDS / BDS empty state following distance-readable typography (`--fs-kds-*`),
 * JaMeja specular card framing, and `>=48px` touch actions.
 */
export function DisplayEmptyState({ station, mode, onRefresh }: DisplayEmptyStateProps) {
  const copy = EMPTY_COPY[station][mode];
  const historyHref = (station === "bar" ? "/bar/history" : "/kitchen/history") as Route;

  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-gradient-to-b from-background to-muted/50 p-8 text-center select-none">
      <div className="border-specular-neutral relative size-[180px] shrink-0 overflow-hidden rounded-[24px] bg-card shadow-sm">
        <Image
          src={copy.imageSrc}
          alt={copy.title}
          fill
          unoptimized
          sizes="180px"
          className="object-cover"
        />
      </div>

      <h2 className="mt-6 text-[length:var(--fs-kds-title)] font-bold tracking-[-0.02em] text-foreground">
        {copy.title}
      </h2>
      <p className="mt-2 max-w-xl text-[length:var(--fs-kds-modifier)] leading-relaxed font-medium text-muted-foreground">
        {copy.description}
      </p>

      {mode !== "history" && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              style={{
                background: "linear-gradient(135deg, #525252 1%, #0A0A0A 58%)",
              }}
              className="border-specular-primary flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl px-5 text-[length:var(--fs-kds-cta)] font-semibold text-white shadow-[0_2px_6px_rgba(10,10,10,0.18)] transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-safe:active:scale-[0.98]"
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              <span>Periksa Tiket Baru</span>
            </button>
          )}

          <Link
            href={historyHref}
            className="border-specular-neutral flex min-h-[48px] items-center rounded-xl bg-card px-5 text-[length:var(--fs-kds-cta)] font-semibold text-foreground shadow-2xs transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-safe:active:scale-[0.98]"
          >
            Lihat Riwayat Selesai
          </Link>
        </div>
      )}
    </main>
  );
}
