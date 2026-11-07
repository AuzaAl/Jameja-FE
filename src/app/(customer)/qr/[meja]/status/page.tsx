"use client";

import Link from "next/link";
import type { Route } from "next";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ChefHat,
  Clock,
  CheckCircle2,
  Flame,
  Plus,
  Receipt,
  Bell,
  UtensilsCrossed,
} from "lucide-react";

import { HairlineDivider } from "@/features/customer/components/hairline-divider";
import { useCustomerStore } from "@/features/customer/store/customer-store";

export default function OrderStatusPage() {
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-4";

  const { batches } = useCustomerStore();

  // Fallback demo batch if none submitted yet
  const displayBatches =
    batches.length > 0
      ? batches
      : [
          {
            batchId: "BATCH-T4-01",
            batchNumber: 1,
            submittedAt: new Date().toISOString(),
            estimatedMinutes: 14,
            status: "cooking" as const,
            items: [
              {
                id: "i-1",
                name: "Butter Chicken Masala",
                quantity: 2,
                portion: "Reguler",
                spicyLevel: 2,
                unitPrice: 48000,
                totalPrice: 96000,
                status: "cooking" as const,
              },
              {
                id: "i-2",
                name: "Garlic Butter Naan",
                quantity: 2,
                portion: "1 Porsi",
                unitPrice: 22000,
                totalPrice: 44000,
                status: "cooking" as const,
              },
              {
                id: "i-3",
                name: "Mango Lassi Dingin",
                quantity: 1,
                portion: "Reguler",
                unitPrice: 26000,
                totalPrice: 26000,
                status: "served" as const,
              },
            ],
            subtotal: 166000,
          },
        ];

  const latestBatch = displayBatches[displayBatches.length - 1];

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAFAFA] pb-28">
      {/* 1. Header Dark Card with ETA Banner */}
      <div className="rounded-b-[24px] bg-[#09090B] px-5 pt-3 pb-6 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]">
        {/* iOS Status Bar */}
        <div className="flex items-center justify-between text-[11px] text-zinc-400">
          <span className="font-semibold tracking-tight">9:41</span>
          <span className="font-mono text-[10px] text-zinc-400">Meja {tableParam}</span>
        </div>

        {/* Nav Bar */}
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href={`/qr/${tableParam}/menu` as Route}
              className="flex size-9 items-center justify-center rounded-xl bg-[#18181B] text-zinc-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] transition-colors hover:text-white active:scale-95"
              aria-label="Kembali ke Menu"
            >
              <ArrowLeft className="size-4" />
            </Link>
            <div>
              <h1 className="text-[16px] font-semibold tracking-tight text-white">
                Status Pesanan
              </h1>
              <p className="text-[11px] text-zinc-400">Dipantau langsung dari KDS Dapur</p>
            </div>
          </div>

          <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#78350F]">
            Meja {tableParam}
          </span>
        </div>

        {/* ETA Countdown Card */}
        <div className="mt-4 flex items-center justify-between rounded-2xl border border-zinc-800/80 bg-[#18181B] p-4 shadow-inner">
          <div>
            <span className="text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
              Estimasi Makanan Tiba
            </span>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="font-mono text-[22px] font-semibold tracking-tight text-white">
                {latestBatch.estimatedMinutes - 2}-{latestBatch.estimatedMinutes} Menit
              </span>
              <span className="size-2 animate-ping rounded-full bg-[#10B981]" />
            </div>
          </div>
          <div className="flex size-12 items-center justify-center rounded-xl bg-[#F59E0B]/20 text-[#F59E0B]">
            <ChefHat className="size-6" />
          </div>
        </div>
      </div>

      {/* 2. Main Content */}
      <main className="flex-1 space-y-4 px-4 pt-4">
        {/* Progres Alur Dapur 3-Step Tracker Card */}
        <div className="space-y-4 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
          <div className="flex items-center justify-between">
            <h2 className="text-[13px] font-semibold tracking-tight text-[#09090B]">
              Progres Alur Dapur
            </h2>
            <span className="font-mono text-[11px] text-zinc-500">Live Sync 3s</span>
          </div>

          <div className="relative flex items-center justify-between">
            {/* Connecting line */}
            <div className="absolute top-4 right-6 left-6 h-0.5 bg-zinc-200" />
            <div className="absolute top-4 left-6 h-0.5 w-1/2 bg-[#F59E0B]" />

            {/* Step 1: Diterima */}
            <div className="relative z-10 flex flex-col items-center">
              <div className="flex size-8 items-center justify-center rounded-full bg-[#10B981] text-white shadow-2xs">
                <CheckCircle2 className="size-4" />
              </div>
              <span className="mt-1.5 text-[11px] font-semibold text-[#09090B]">Diterima</span>
            </div>

            {/* Step 2: Sedang Dimasak */}
            <div className="relative z-10 flex flex-col items-center">
              <div className="flex size-8 items-center justify-center rounded-full bg-[#F59E0B] text-white shadow-[0_0_12px_rgba(245,158,11,0.5)]">
                <Flame className="size-4 animate-pulse" />
              </div>
              <span className="mt-1.5 text-[11px] font-semibold text-[#F59E0B]">Dimasak</span>
            </div>

            {/* Step 3: Siap Disajikan */}
            <div className="relative z-10 flex flex-col items-center">
              <div className="flex size-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-400">
                <UtensilsCrossed className="size-4" />
              </div>
              <span className="mt-1.5 text-[11px] font-medium text-zinc-400">Disajikan</span>
            </div>
          </div>
        </div>

        {/* Batches & Items Tracking */}
        {displayBatches.map((batch) => (
          <div
            key={batch.batchId}
            className="space-y-3 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.03)]"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="rounded bg-zinc-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-zinc-700">
                  {batch.batchId} (Putaran {batch.batchNumber})
                </span>
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#F59E0B]">
                <Clock className="size-3" />
                Sedang Dimasak
              </span>
            </div>

            <HairlineDivider />

            <div className="space-y-2.5">
              {batch.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-[13px]">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[12px] font-semibold text-[#09090B]">
                      {item.quantity}x
                    </span>
                    <div>
                      <span className="font-semibold text-[#09090B]">{item.name}</span>
                      <p className="text-[11px] text-zinc-500">
                        {item.portion} {item.spicyLevel ? `· Lvl ${item.spicyLevel}` : ""}
                      </p>
                    </div>
                  </div>

                  {item.status === "served" ? (
                    <span className="rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-semibold text-[#047857]">
                      Disajikan
                    </span>
                  ) : (
                    <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-semibold text-[#78350F]">
                      Memasak
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Direct Bill Action Trigger */}
        <div className="flex items-center justify-between rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
          <div>
            <h3 className="text-[13.5px] font-semibold text-[#09090B]">Sudah Selesai Makan?</h3>
            <p className="text-[11.5px] text-zinc-500">
              Lihat total tagihan meja atau bayar mandiri
            </p>
          </div>
          <Link
            href={`/qr/${tableParam}/bill` as Route}
            className="flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-[12.5px] font-semibold text-white transition-transform active:scale-95"
          >
            <Receipt className="size-3.5" />
            <span>Lihat Tagihan</span>
          </Link>
        </div>
      </main>

      {/* 3. Sticky Bottom Action Dock */}
      <div className="fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t border-zinc-200/80 bg-white/95 px-4 pt-3 pb-5 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur-md">
        <div className="grid grid-cols-2 gap-2.5">
          <Link
            href={`/qr/${tableParam}/panggil` as Route}
            className="flex h-12 items-center justify-center gap-1.5 rounded-xl border border-zinc-200/80 bg-white text-[13.5px] font-semibold text-[#09090B] shadow-2xs hover:bg-zinc-50 active:scale-95"
          >
            <Bell className="size-4 text-[#F59E0B]" />
            <span>Panggil Pelayan</span>
          </Link>

          <Link
            href={`/qr/${tableParam}/menu` as Route}
            className="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-[#F59E0B] text-[13.5px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] hover:bg-[#D97706] active:scale-95"
          >
            <Plus className="size-4" />
            <span>+ Tambah Menu</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
