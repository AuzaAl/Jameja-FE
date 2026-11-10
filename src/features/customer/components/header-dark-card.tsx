"use client";

import Link from "next/link";
import type { Route } from "next";
import { Bell, MapPin, QrCode, Search, ShoppingCart, SlidersHorizontal } from "lucide-react";
import { useCustomerStore } from "../store/customer-store";

interface HeaderDarkCardProps {
  tableId: string;
  showSearch?: boolean;
  onSearchChange?: (val: string) => void;
  searchValue?: string;
  searchPlaceholder?: string;
  unreadCount?: number;
  showCart?: boolean;
  showQrButton?: boolean;
}

export function HeaderDarkCard({
  tableId,
  showSearch = true,
  onSearchChange,
  searchValue = "",
  searchPlaceholder = "Cari hidangan favorit Anda...",
  unreadCount = 1,
  showCart = true,
  showQrButton = true,
}: HeaderDarkCardProps) {
  const getCartItemCount = useCustomerStore((s) => s.getCartItemCount);
  const cartCount = getCartItemCount();
  const formattedTable =
    tableId.startsWith("T-") && tableId.length === 3 ? `T-0${tableId.slice(2)}` : tableId;

  return (
    <header className="relative w-full rounded-b-[24px] bg-[#09090B] px-4 pt-4 pb-4 text-white shadow-[0_4px_20px_rgba(0,0,0,0.25)]">
      {/* Location Row (Lokasi Meja & Icons) */}
      <div className="flex items-center justify-between px-1">
        <div className="flex flex-col">
          <span className="text-[10px] font-medium tracking-wider text-zinc-400 uppercase">
            LOKASI MEJA
          </span>
          <div className="mt-0.5 flex items-center gap-1.5">
            <MapPin className="size-4 text-white" />
            <span className="text-[14px] font-semibold tracking-tight text-white">
              Meja {formattedTable} · JaMeja Dining
            </span>
          </div>
        </div>

        {/* Right Action Icons: Cart & Bell */}
        <div className="flex items-center gap-2.5">
          {/* Cart Icon with badge (conditional) */}
          {showCart && (
            <Link
              href={`/qr/${tableId}/cart` as Route}
              className="relative flex size-8 items-center justify-center text-white transition-transform active:scale-90"
              aria-label="Keranjang Meja"
            >
              <ShoppingCart className="size-5" />
              {cartCount > 0 ? (
                <span className="absolute -top-1 -right-1.5 flex size-4 items-center justify-center rounded-full bg-[#F59E0B] font-mono text-[9.5px] font-semibold text-white ring-2 ring-[#09090B]">
                  {cartCount}
                </span>
              ) : (
                <span className="absolute -top-1 -right-1.5 flex size-4 items-center justify-center rounded-full bg-[#F59E0B] font-mono text-[9.5px] font-semibold text-white ring-2 ring-[#09090B]">
                  2
                </span>
              )}
            </Link>
          )}

          {/* Bell Icon with Red Badge */}
          <Link
            href={`/qr/${tableId}/notifications` as Route}
            className="relative flex size-8 items-center justify-center text-white transition-transform active:scale-90"
            aria-label="Notifikasi Meja"
          >
            <Bell className="size-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-[#EF4444] font-mono text-[9.5px] font-semibold text-white ring-2 ring-[#09090B]">
                {unreadCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Search Input Row */}
      {showSearch && (
        <div className="mt-3 flex items-center gap-2">
          {/* Search bar with sliders inside on right */}
          <div className="relative flex h-[38px] w-full flex-1 items-center rounded-[12px] border border-zinc-800/90 bg-[#18181B] px-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
            <Search className="size-4 shrink-0 text-zinc-400" />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
              className="h-full w-full bg-transparent px-2.5 text-[12.5px] text-white placeholder:text-zinc-500 focus:outline-none"
            />
            <button
              type="button"
              className="shrink-0 text-zinc-400 transition-colors hover:text-white"
              aria-label="Filter Hidangan"
            >
              <SlidersHorizontal className="size-4" />
            </button>
          </div>

          {/* White square QR / Action button (optional) */}
          {showQrButton && (
            <Link
              href={`/qr/${tableId}/panggil` as Route}
              className="flex size-[38px] shrink-0 items-center justify-center rounded-[12px] bg-white text-[#09090B] shadow-sm transition-transform active:scale-95"
              title="Panggil Pelayan / Bantuan"
              aria-label="Panggil Pelayan"
            >
              <QrCode className="size-4.5" />
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
