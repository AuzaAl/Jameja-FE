"use client";

import { GlassWater, PlusCircle, RefreshCw } from "lucide-react";
import { useBds } from "../bds-context";

interface BdsEmptyStateProps {
  tab: "order-baru" | "preparing" | "ready";
}

export function BdsEmptyState({ tab }: BdsEmptyStateProps) {
  const { addNewOrder, resetDemoOrders } = useBds();

  const title =
    tab === "order-baru"
      ? "Tidak Ada Antrian Minuman Baru"
      : tab === "preparing"
        ? "Semua Minuman Selesai Diracik"
        : "Tidak Ada Minuman yang Menunggu Runner";

  const description =
    tab === "order-baru"
      ? "Semua pesanan minuman dari kasir, QR meja, dan ojol telah diproses ke stasiun racik."
      : tab === "preparing"
        ? "Saat ini tidak ada minuman yang sedang dalam proses pembuatan barista."
        : "Semua pesanan yang siap saji telah diambil oleh runner untuk diantarkan ke meja tamu.";

  return (
    <div className="flex h-full min-h-[380px] w-full flex-col items-center justify-center p-8 text-center select-none">
      <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500">
        <GlassWater className="size-8" />
      </div>

      <h3 className="text-base font-semibold text-[#18181B] dark:text-zinc-100">{title}</h3>
      <p className="mt-1.5 max-w-md text-xs text-[#71717A] dark:text-zinc-400">{description}</p>

      <div className="mt-6 flex items-center gap-3">
        <button
          type="button"
          onClick={addNewOrder}
          className="flex items-center gap-1.5 rounded-xl bg-[#18181B] px-4 py-2 text-xs font-medium text-white transition hover:bg-zinc-800 active:scale-95 dark:bg-zinc-100 dark:text-zinc-900"
        >
          <PlusCircle className="size-3.5" />
          Simulasi Order Masuk
        </button>

        <button
          type="button"
          onClick={resetDemoOrders}
          className="flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-[#71717A] transition hover:bg-zinc-50 active:scale-95 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
        >
          <RefreshCw className="size-3.5" />
          Reset Demo
        </button>
      </div>
    </div>
  );
}
