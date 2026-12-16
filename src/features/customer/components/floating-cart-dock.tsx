"use client";

import Link from "next/link";
import type { Route } from "next";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { useQrRoute } from "../qr-context";
import { useCustomerStore } from "../store/customer-store";

interface FloatingCartDockProps {
  tableId: string;
  displayTableCode?: string;
}

export function FloatingCartDock({ tableId, displayTableCode }: FloatingCartDockProps) {
  const qrRoute = useQrRoute(tableId);
  const getCartItemCount = useCustomerStore((s) => s.getCartItemCount);
  const getCartSubtotal = useCustomerStore((s) => s.getCartSubtotal);

  const count = getCartItemCount();
  const subtotal = getCartSubtotal();
  const formattedTable = displayTableCode ?? qrRoute.tableCode;

  if (count <= 0) return null;

  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
      <Link
        href={qrRoute.buildPath("cart") as Route}
        className="border-specular-neutral pointer-events-auto flex min-h-[58px] w-full items-center justify-between gap-2.5 rounded-[16px] bg-white px-3.5 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.12)] transition-transform active:scale-98"
      >
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <div className="border-specular-neutral flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#18181B]">
            <ShoppingBag className="size-4.5" />
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-[13px] font-semibold text-[#09090B]">
              {count} Item di Keranjang
            </span>
            <span className="truncate font-mono text-[11.5px] font-medium text-[#71717A] tabular-nums">
              Rp {subtotal.toLocaleString("id-ID")} · Meja {formattedTable}
            </span>
          </div>
        </div>

        <span className="border-specular-status flex h-[38px] shrink-0 items-center gap-1.5 rounded-[10px] bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] px-3.5 text-[12.5px] font-semibold whitespace-nowrap text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] [--specular-color:#F59E0B]">
          <span>Lihat Cart</span>
          <ArrowRight className="size-3.5 shrink-0" />
        </span>
      </Link>
    </div>
  );
}
