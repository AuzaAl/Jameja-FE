"use client";

import Link from "next/link";
import type { Route } from "next";
import { ShoppingBag, ArrowRight, Clock } from "lucide-react";
import { useCustomerStore } from "../store/customer-store";

interface FloatingCartDockProps {
  tableId: string;
}

export function FloatingCartDock({ tableId }: FloatingCartDockProps) {
  const batches = useCustomerStore((s) => s.batches);
  const sessionStatus = useCustomerStore((s) => s.sessionStatus);
  const getCartItemCount = useCustomerStore((s) => s.getCartItemCount);
  const getCartSubtotal = useCustomerStore((s) => s.getCartSubtotal);

  const itemCount = getCartItemCount();
  const subtotal = getCartSubtotal();

  // If cart has items, show Cart Dock
  if (itemCount > 0) {
    return (
      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="pointer-events-auto flex h-[60px] w-full items-center justify-between rounded-2xl border border-zinc-200/80 bg-white px-3.5 shadow-[0_8px_24px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.8)]">
          {/* Left: Summary */}
          <div className="flex items-center gap-2.5">
            <div className="relative flex size-10 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#78350F]">
              <ShoppingBag className="size-5" />
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F59E0B] px-1 font-mono text-[10px] font-semibold text-white">
                {itemCount}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-zinc-500">Total Sementara</span>
              <div className="font-mono text-[15px] font-semibold tracking-tight text-[#09090B]">
                Rp {subtotal.toLocaleString("id-ID")}
              </div>
            </div>
          </div>

          {/* Right: CTA button */}
          <Link
            href={`/qr/${tableId}/cart` as Route}
            className="flex h-11 items-center gap-1.5 rounded-xl bg-[#F59E0B] px-4 text-[13.5px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] transition-all hover:bg-[#D97706] active:scale-95"
          >
            <span>Lihat Keranjang</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    );
  }

  // If cart is empty but active order exists in kitchen, show Kitchen Tracker Dock (Screen 1c)
  if (batches.length > 0 && sessionStatus === "in_kitchen") {
    const activeBatch = batches[batches.length - 1];
    return (
      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="pointer-events-auto flex h-[60px] w-full items-center justify-between rounded-2xl border border-amber-200/80 bg-[#FFFBEB] px-3.5 shadow-[0_8px_24px_rgba(245,158,11,0.15),inset_0_1px_0_rgba(255,255,255,0.8)]">
          <div className="flex items-center gap-2.5">
            <div className="flex size-10 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#F59E0B]">
              <Clock className="animate-spin-slow size-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-[#78350F]">
                {activeBatch.batchId} Sedang Dimasak
              </span>
              <div className="font-mono text-[12px] text-zinc-600">
                Estimasi ~{activeBatch.estimatedMinutes} menit
              </div>
            </div>
          </div>

          <Link
            href={`/qr/${tableId}/status` as Route}
            className="flex h-11 items-center gap-1.5 rounded-xl bg-[#09090B] px-4 text-[13px] font-semibold text-white transition-all hover:bg-zinc-800 active:scale-95"
          >
            <span>Lacak Dapur</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  return null;
}
