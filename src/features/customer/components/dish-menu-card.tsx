"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { Minus, Plus, UtensilsCrossed } from "lucide-react";
import { useQrRoute } from "../qr-context";
import { useCustomerStore } from "../store/customer-store";
import type { CustomerMenuItem } from "../types";

interface DishMenuCardProps {
  tableId: string;
  item: CustomerMenuItem;
  onQuickAdd?: (item: CustomerMenuItem) => void;
}

export function DishMenuCard({ tableId, item, onQuickAdd }: DishMenuCardProps) {
  const qrRoute = useQrRoute(tableId);
  const cart = useCustomerStore((s) => s.cart);
  const updateCartQty = useCustomerStore((s) => s.updateCartQty);
  const removeFromCart = useCustomerStore((s) => s.removeFromCart);
  const addToCart = useCustomerStore((s) => s.addToCart);

  const cartEntry = cart.find((c) => c.menuItem.id === item.id);
  const inCartQty = cartEntry?.quantity || 0;
  const soldOut = Boolean(item.isSoldOut);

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
    if (soldOut) return;
    if (cartEntry) {
      updateCartQty(cartEntry.cartItemId, 1);
    } else if (onQuickAdd) {
      onQuickAdd(item);
    } else {
      addToCart({ menuItem: item, quantity: 1 });
    }
  };

  return (
    <div
      className={`group border-specular-neutral relative flex min-h-[92px] w-full items-center justify-between gap-2 rounded-[14px] bg-white p-3 shadow-2xs transition-all ${
        soldOut ? "opacity-60" : ""
      }`}
    >
      <Link
        href={qrRoute.buildPath(`menu/${item.slug}`) as Route}
        className="flex min-w-0 flex-1 items-center gap-3"
      >
        <div className="border-specular-neutral relative size-[68px] shrink-0 overflow-hidden rounded-[10px] bg-zinc-50">
          {item.image ? (
            <Image
              src={item.image}
              alt={item.name}
              fill
              sizes="68px"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-zinc-400">
              <UtensilsCrossed className="size-5" />
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-center">
          <h3 className="truncate text-[14px] font-semibold tracking-tight text-[#09090B]">
            {item.name}
          </h3>
          {item.description && (
            <p className="mt-0.5 line-clamp-1 text-[12px] text-[#71717A]">{item.description}</p>
          )}
          <div className="mt-1.5 flex items-center gap-2">
            <span className="font-mono text-[13.5px] font-semibold text-[#09090B] tabular-nums">
              Rp {item.price.toLocaleString("id-ID")}
            </span>
            {soldOut && <span className="text-[11px] font-medium text-[#DC2626]">Habis</span>}
          </div>
        </div>
      </Link>

      <div className="shrink-0">
        {soldOut ? (
          <span className="px-2 text-[11.5px] font-medium whitespace-nowrap text-[#71717A]">
            Habis
          </span>
        ) : inCartQty > 0 ? (
          <div className="flex h-[32px] items-center gap-2">
            <button
              type="button"
              onClick={handleMinus}
              className="border-specular-neutral flex size-8 items-center justify-center rounded-full bg-white text-[#18181B] shadow-2xs transition-colors hover:bg-zinc-50 active:scale-90"
              aria-label="Kurangi Jumlah"
            >
              <Minus className="size-3.5 text-[#18181B]" />
            </button>
            <span className="min-w-[16px] text-center font-mono text-[13px] font-semibold text-[#09090B] tabular-nums">
              {inCartQty}
            </span>
            <button
              type="button"
              onClick={handlePlus}
              className="border-specular-neutral flex size-8 items-center justify-center rounded-full bg-white text-[#18181B] shadow-2xs transition-colors hover:bg-zinc-50 active:scale-90"
              aria-label="Tambah Jumlah"
            >
              <Plus className="size-3.5 text-[#18181B]" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handlePlus}
            className="border-specular-neutral flex size-9 items-center justify-center rounded-full bg-white text-zinc-900 shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
            title={`Tambah ${item.name}`}
            aria-label={`Tambah ${item.name}`}
          >
            <Plus className="size-4 text-zinc-900" />
          </button>
        )}
      </div>
    </div>
  );
}
