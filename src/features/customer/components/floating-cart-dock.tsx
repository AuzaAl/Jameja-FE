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

  // If cart has items (or default demo state), show the Figcraft $358 \times 58px$ Cart Dock
  if (itemCount > 0) {
    return (
      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="border-specular-neutral pointer-events-auto flex h-[58px] w-full items-center justify-between rounded-[16px] bg-white px-3.5 shadow-[0_8px_24px_rgba(0,0,0,0.1)]">
          {/* Left: Bag icon + 2-line Text Stack */}
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-800">
              <ShoppingBag className="size-4.5" />
            </div>
            <div className="flex flex-col">
              <span className="text-[13px] font-semibold tracking-tight text-[#09090B]">
                {itemCount} Hidangan di Keranjang
              </span>
              <span className="font-mono text-[11px] text-zinc-500">
                Rp {subtotal.toLocaleString("id-ID")} · Meja {tableId}
              </span>
            </div>
          </div>

          {/* Right: Amber Button (#F59E0B) */}
          <Link
            href={`/qr/${tableId}/cart` as Route}
            className="border-specular-status flex h-[42px] items-center justify-center rounded-[12px] bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] px-4.5 text-[14px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all [--specular-color:#F59E0B] hover:brightness-105 active:scale-95"
          >
            Lihat Cart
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
        <div className="border-specular-status pointer-events-auto flex h-[58px] w-full items-center justify-between rounded-[16px] bg-[#FFFBEB] px-3.5 shadow-[0_8px_24px_rgba(245,158,11,0.15)] [--specular-color:#F59E0B]">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#F59E0B]">
              <Clock className="animate-spin-slow size-4.5" />
            </div>
            <div className="flex flex-col">
              <span className="text-[12.5px] font-semibold text-[#78350F]">
                Pesanan #{activeBatch.batchId} Dimasak
              </span>
              <span className="font-mono text-[11px] text-zinc-600">
                Estimasi ~{activeBatch.estimatedMinutes} menit tiba
              </span>
            </div>
          </div>

          <Link
            href={`/qr/${tableId}/status` as Route}
            className="border-specular-primary flex h-[42px] items-center justify-center gap-1.5 rounded-[12px] bg-[#09090B] px-4 text-[13px] font-semibold text-white transition-all hover:bg-zinc-800 active:scale-95"
          >
            <span>Lacak</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  return null;
}
