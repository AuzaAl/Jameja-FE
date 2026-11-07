"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import type { CustomerMenuItem } from "../types";
import { useCustomerStore } from "../store/customer-store";

interface DishMenuCardProps {
  tableId: string;
  item: CustomerMenuItem;
  onQuickAdd?: (item: CustomerMenuItem) => void;
}

export function DishMenuCard({ tableId, item, onQuickAdd }: DishMenuCardProps) {
  const cart = useCustomerStore((s) => s.cart);
  const cartItem = cart.find((c) => c.menuItem.id === item.id);
  const inCartQty = cartItem?.quantity || 0;

  return (
    <div className="group relative flex w-full items-center gap-3 rounded-2xl border border-zinc-200/80 bg-white p-3 shadow-[0_2px_8px_rgba(0,0,0,0.03),inset_0_1px_0_rgba(255,255,255,0.8)] transition-all hover:border-zinc-300">
      {/* Clickable Area to Detail */}
      <Link
        href={`/qr/${tableId}/menu/${item.slug}`}
        className="flex min-w-0 flex-1 items-center gap-3"
      >
        {/* Dish Thumbnail */}
        <div className="relative size-20 shrink-0 overflow-hidden rounded-xl border border-zinc-200/60 bg-[#F4F4F5]">
          {/* Subtle food fallback graphic */}
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-50 to-orange-100 text-2xl select-none">
            {item.category === "Minuman" ? "🧋" : item.category === "Roti" ? "🫓" : "🍛"}
          </div>

          {item.tag && (
            <span className="backdrop-blur-2xs absolute top-1 left-1 rounded bg-[#09090B]/90 px-1 py-0.5 text-[9px] font-semibold text-white">
              {item.tag}
            </span>
          )}
        </div>

        {/* Text Info Stack */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate text-[14px] font-semibold tracking-tight text-[#09090B] transition-colors group-hover:text-[#F59E0B]">
              {item.name}
            </h3>
          </div>
          <p className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-zinc-500">
            {item.description}
          </p>
          <div className="mt-1.5 flex items-center justify-between">
            <span className="font-mono text-[13.5px] font-semibold text-[#F59E0B]">
              Rp {item.price.toLocaleString("id-ID")}
            </span>
          </div>
        </div>
      </Link>

      {/* Quick Add Button / Quantity Counter */}
      <div className="shrink-0 pl-1">
        {inCartQty > 0 ? (
          <Link
            href={`/qr/${tableId}/cart`}
            className="flex h-8 items-center gap-1 rounded-lg bg-[#FEF3C7] px-2.5 font-mono text-[12px] font-semibold text-[#78350F] transition-transform active:scale-95"
          >
            <span>{inCartQty} di Cart</span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onQuickAdd?.(item);
            }}
            className="flex size-9 items-center justify-center rounded-xl bg-[#09090B] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-all hover:bg-[#F59E0B] active:scale-95"
            title={`Tambah ${item.name}`}
            aria-label={`Tambah ${item.name}`}
          >
            <Plus className="size-4" />
          </button>
        )}
      </div>
    </div>
  );
}
