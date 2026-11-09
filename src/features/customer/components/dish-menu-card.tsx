"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { Minus, Plus } from "lucide-react";
import type { CustomerMenuItem } from "../types";
import { useCustomerStore } from "../store/customer-store";

interface DishMenuCardProps {
  tableId: string;
  item: CustomerMenuItem;
  onQuickAdd?: (item: CustomerMenuItem) => void;
}

export function DishMenuCard({ tableId, item, onQuickAdd }: DishMenuCardProps) {
  const cart = useCustomerStore((s) => s.cart);
  const updateCartQty = useCustomerStore((s) => s.updateCartQty);
  const removeFromCart = useCustomerStore((s) => s.removeFromCart);
  const addToCart = useCustomerStore((s) => s.addToCart);

  const cartEntry = cart.find((c) => c.menuItem.id === item.id);
  const inCartQty = cartEntry?.quantity || 0;

  const handleMinus = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!cartEntry) return;
    if (cartEntry.quantity <= 1) {
      removeFromCart(cartEntry.cartItemId);
    } else {
      updateCartQty(cartEntry.cartItemId, -1);
    }
  };

  const handlePlus = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (cartEntry) {
      updateCartQty(cartEntry.cartItemId, 1);
    } else {
      if (onQuickAdd) {
        onQuickAdd(item);
      } else {
        addToCart({ menuItem: item, quantity: 1 });
      }
    }
  };

  return (
    <div className="group relative flex h-[102px] w-full items-center justify-between rounded-[16px] border border-[#E4E4E7] bg-white p-3 shadow-2xs transition-all hover:border-zinc-300">
      {/* Clickable Area to Detail */}
      <Link
        href={`/qr/${tableId}/menu/${item.slug}` as Route}
        className="flex min-w-0 flex-1 items-center gap-3"
      >
        {/* Dish Thumbnail (76x76px) */}
        <div className="relative size-[76px] shrink-0 overflow-hidden rounded-[12px] bg-zinc-100">
          {item.image ? (
            <Image
              src={item.image}
              alt={item.name}
              fill
              sizes="76px"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-50 to-orange-100 text-2xl select-none">
              🍛
            </div>
          )}

          {item.tag && (
            <span className="absolute top-1 left-1 rounded bg-[#09090B]/90 px-1.5 py-0.5 text-[9px] font-semibold text-white">
              {item.tag}
            </span>
          )}
        </div>

        {/* Text Info Stack */}
        <div className="flex min-w-0 flex-1 flex-col justify-center">
          <h3 className="truncate text-[14px] font-semibold tracking-tight text-[#09090B] group-hover:text-[#F59E0B]">
            {item.name}
          </h3>
          <div className="mt-0.5 flex items-center text-[11px] font-medium text-[#F59E0B]">
            <span>{item.ratingText || `★ ${item.rating || "4.8"} · Rekomendasi`}</span>
          </div>
          <div className="mt-1 flex items-center">
            <span className="font-mono text-[14px] font-semibold text-[#09090B] tabular-nums">
              Rp {item.price.toLocaleString("id-ID")}
            </span>
          </div>
        </div>
      </Link>

      {/* Right Action: RowStepper (- 1 +) or Single Circular Plus Button */}
      <div className="shrink-0 pl-2">
        {inCartQty > 0 ? (
          /* RowStepper: 28px circular minus, quantity number, 28px circular plus with 8px gap */
          <div className="flex h-[28px] items-center gap-2">
            <button
              type="button"
              onClick={handleMinus}
              className="flex size-7 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#18181B] shadow-2xs transition-colors hover:bg-zinc-50 active:scale-90"
              aria-label="Kurangi Jumlah"
            >
              <Minus className="size-3 text-[#18181B]" />
            </button>
            <span className="min-w-[14px] text-center font-mono text-[13px] font-semibold text-[#09090B]">
              {inCartQty}
            </span>
            <button
              type="button"
              onClick={handlePlus}
              className="flex size-7 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#18181B] shadow-2xs transition-colors hover:bg-zinc-50 active:scale-90"
              aria-label="Tambah Jumlah"
            >
              <Plus className="size-3 text-[#18181B]" />
            </button>
          </div>
        ) : (
          /* Btn Add: 36px circular plus button with subtle specular border */
          <button
            type="button"
            onClick={handlePlus}
            className="flex size-9 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#18181B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
            title={`Tambah ${item.name}`}
            aria-label={`Tambah ${item.name}`}
          >
            <Plus className="size-4 text-[#18181B]" />
          </button>
        )}
      </div>
    </div>
  );
}
