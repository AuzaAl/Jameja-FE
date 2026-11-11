"use client";

import Link from "next/link";
import type { Route } from "next";
import { useParams } from "next/navigation";
import {
  ChevronLeft,
  CheckCircle2,
  ChefHat,
  Clock,
  Bell,
  Plus,
  Receipt,
  ChevronRight,
} from "lucide-react";

import { useCustomerStore } from "@/features/customer/store/customer-store";

// Mock dishes matching Figcraft Frame 5 & screenshot
const DEFAULT_STATUS_ITEMS = [
  {
    id: "dish-1",
    name: "Butter Chicken Masala",
    qty: 2,
    status: "cooking",
    label: "Sedang Dimasak",
  },
  { id: "dish-2", name: "Garlic Butter Naan", qty: 1, status: "ready", label: "Siap Saji" },
  { id: "dish-3", name: "Mango Lassi Dingin", qty: 1, status: "served", label: "Sudah Disajikan" },
];

export default function OrderStatusPage() {
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-04";

  const { batches, cart } = useCustomerStore();

  // Consolidate ordered dishes from batches or cart if available, else default showcase dishes
  const displayItems = (() => {
    if (batches.length > 0) {
      const items = batches.flatMap((b) => b.items);
      return items.map((it, idx) => {
        const isLast = idx === items.length - 1;
        const isFirst = idx === 0;
        const status = isFirst ? "cooking" : isLast ? "served" : "ready";
        const label =
          status === "cooking"
            ? "Sedang Dimasak"
            : status === "ready"
              ? "Siap Saji"
              : "Sudah Disajikan";
        return {
          id: it.id || `batch-item-${idx}`,
          name: it.name,
          qty: it.quantity,
          status,
          label,
        };
      });
    }

    if (cart.length > 0) {
      return cart.map((ci, idx) => {
        const status = idx === 0 ? "cooking" : idx === 1 ? "ready" : "served";
        const label =
          status === "cooking"
            ? "Sedang Dimasak"
            : status === "ready"
              ? "Siap Saji"
              : "Sudah Disajikan";
        return {
          id: ci.cartItemId,
          name: ci.menuItem.name,
          qty: ci.quantity,
          status,
          label,
        };
      });
    }

    return DEFAULT_STATUS_ITEMS;
  })();

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] pb-28 text-[#09090B]">
      {/* 1. Header (Chevron back + Status Pesanan title, no fake status bar) */}
      <header className="relative flex items-center justify-between bg-white px-4 pt-4 pb-2">
        <Link
          href={`/qr/${tableParam}/menu` as Route}
          className="flex size-9 items-center justify-center rounded-full text-[#09090B] transition-transform active:scale-90"
          aria-label="Kembali ke Menu"
        >
          <ChevronLeft className="size-6 text-[#09090B]" />
        </Link>
        <h1 className="text-[17px] font-semibold text-[#09090B]">Status Pesanan</h1>
        <div className="size-9" />
      </header>

      {/* Main Content Area */}
      <main className="flex-1 space-y-5 px-4 pt-3">
        {/* 2. Timeline Card: Progres Alur Dapur (358x204px r:16 fill:#FAFAFA) */}
        <section className="rounded-[16px] border border-[#E4E4E7] bg-[#FAFAFA] p-4.5 shadow-2xs">
          <h2 className="text-[15px] font-semibold text-[#09090B]">Progres Alur Dapur</h2>

          <div className="mt-3.5 space-y-2.5">
            {/* Step 1: Pesanan Diterima Dapur */}
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#09090B]" />
              <div className="flex min-w-0 flex-col">
                <span className="text-[14px] font-semibold text-[#09090B]">
                  Pesanan Diterima Dapur
                </span>
                <span className="mt-0.5 text-[12px] text-[#71717A]">
                  Pukul 19:35 WIB · Meja {tableParam} dikonfirmasi
                </span>
              </div>
            </div>

            {/* Step 2 (Active Step Banner): Sedang Dimasak di Dapur */}
            <div className="my-2 flex items-center gap-3 rounded-[12px] border border-amber-500/40 border-t-white/40 bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_2px_8px_rgba(245,158,11,0.25)] transition-all">
              <ChefHat className="size-5 shrink-0 text-white" />
              <div className="flex min-w-0 flex-col">
                <span className="text-[14px] font-semibold text-white">
                  Sedang Dimasak di Dapur
                </span>
                <span className="mt-0.5 text-[12px] text-[#FEF3C7]">
                  Panggang tandoori naan & kuah kari segar
                </span>
              </div>
            </div>

            {/* Step 3: Siap Diantar ke Meja */}
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 size-5 shrink-0 text-[#71717A]" />
              <div className="flex min-w-0 flex-col">
                <span className="text-[14px] font-medium text-[#71717A]">
                  Siap Diantar ke Meja {tableParam}
                </span>
                <span className="mt-0.5 text-[12px] text-[#A1A1AA]">
                  Pelayan standby membawakan hidangan
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Section: Daftar Hidangan */}
        <section>
          <h2 className="mb-2.5 text-[15px] font-semibold text-[#09090B]">Daftar Hidangan</h2>

          <div className="space-y-2">
            {displayItems.map((item) => (
              <div
                key={item.id}
                className="flex h-[44px] w-full items-center justify-between rounded-[12px] border border-[#E4E4E7] bg-white px-3.5 shadow-2xs"
              >
                {/* Dish name with quantity */}
                <span className="truncate pr-2 text-[13.5px] font-medium text-[#09090B]">
                  {item.name} (x{item.qty})
                </span>

                {/* Status Pill Badge */}
                {item.status === "cooking" ? (
                  <span className="shrink-0 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-semibold text-[#F59E0B]">
                    Sedang Dimasak
                  </span>
                ) : item.status === "ready" ? (
                  <span className="shrink-0 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#10B981]">
                    Siap Saji
                  </span>
                ) : (
                  <span className="shrink-0 rounded-full bg-[#F4F4F5] px-2.5 py-0.5 text-[11px] font-semibold text-[#71717A]">
                    Sudah Disajikan
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Quick Link to View Bill / Tagihan */}
          <Link
            href={`/qr/${tableParam}/bill` as Route}
            className="mt-3 flex items-center justify-between rounded-2xl border border-zinc-200/80 bg-white p-3.5 transition-all hover:bg-zinc-50 active:scale-98"
          >
            <div className="flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Receipt className="size-5" />
              </div>
              <div className="text-left">
                <span className="text-[13.5px] font-semibold text-[#09090B]">
                  Lihat Tagihan Meja
                </span>
                <p className="text-[11.5px] text-zinc-500">Total sementara & metode pembayaran</p>
              </div>
            </div>
            <ChevronRight className="size-4 text-zinc-400" />
          </Link>
        </section>
      </main>

      {/* 4. Sticky Bottom Action Dock (358 x 62px) */}
      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="pointer-events-auto flex h-[62px] w-full items-center justify-between gap-3 rounded-[16px] border border-[#E4E4E7] bg-white px-3 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          {/* Left Button: Panggil Pelayan -> navigates to /qr/[meja]/panggil (Frame 8) */}
          <Link
            href={`/qr/${tableParam}/panggil` as Route}
            className="flex h-[44px] flex-1 items-center justify-center gap-2 rounded-[12px] border border-[#E4E4E7] bg-white text-[13.5px] font-semibold text-[#09090B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
          >
            <Bell className="size-4 text-[#09090B]" />
            <span>Panggil Pelayan</span>
          </Link>

          {/* Right Button: + Tambah Menu -> navigates to Menu */}
          <Link
            href={`/qr/${tableParam}/menu` as Route}
            className="flex h-[44px] flex-1 items-center justify-center gap-1.5 rounded-[12px] border border-amber-500/40 border-t-white/30 bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] text-[13.5px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all hover:brightness-105 active:scale-95"
          >
            <Plus className="size-4 text-white" />
            <span>Tambah Menu</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
