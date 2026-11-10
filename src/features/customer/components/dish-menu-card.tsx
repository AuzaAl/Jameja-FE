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
  cookingBadge?: string;
  customSubtitle?: string;
  imageOverride?: string;
}

export function DishMenuCard({
  tableId,
  item,
  onQuickAdd,
  cookingBadge,
  customSubtitle,
  imageOverride,
}: DishMenuCardProps) {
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

  const displayImage = imageOverride || item.image;

  // Format subtitle into amber star + grey sales count
  const renderSubtitle = () => {
    if (customSubtitle) {
      const parts = customSubtitle.split("·");
      if (parts.length > 1) {
        return (
          <span>
            <span className="font-semibold text-[#F59E0B]">{parts[0].trim()}</span>
            {" · "}
            <span className="text-zinc-500">{parts.slice(1).join("·").trim()}</span>
          </span>
        );
      }
      return <span className="text-zinc-500">{customSubtitle}</span>;
    }

    return (
      <span>
        <span className="font-semibold text-[#F59E0B]">★ {item.rating || "4.8"}</span>
        {" · "}
        <span className="text-zinc-500">1.2k+ Terjual</span>
      </span>
    );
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
          {displayImage ? (
            <Image
              src={displayImage}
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

          {!cookingBadge && item.tag && (
            <span className="absolute top-1 left-1 rounded bg-[#09090B]/90 px-1.5 py-0.5 text-[9px] font-semibold text-white">
              {item.tag}
            </span>
          )}
        </div>

        {/* Text Info Stack */}
        <div className="flex min-w-0 flex-1 flex-col justify-center">
          {cookingBadge && (
            <div className="mb-0.5">
              <span className="inline-block rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-semibold text-[#047857]">
                {cookingBadge}
              </span>
            </div>
          )}
          <h3 className="truncate text-[14px] font-semibold tracking-tight text-[#09090B] group-hover:text-[#F59E0B]">
            {item.name}
          </h3>
          <div className="mt-0.5 flex items-center text-[11.5px] font-medium">
            {renderSubtitle()}
          </div>
          <div className="mt-1 flex items-center">
            <span className="font-mono text-[14px] font-semibold text-[#09090B] tabular-nums">
              Rp {item.price.toLocaleString("id-ID")}
            </span>
          </div>
        </div>
      </Link>

      {/* Right Action: Stepper or Circular Plus Button */}
      <div className="shrink-0 pl-2">
        {inCartQty > 0 ? (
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
          <button
            type="button"
            onClick={handlePlus}
            className="flex size-9 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-900 shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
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
