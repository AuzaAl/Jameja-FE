"use client";

import Link from "next/link";
import type { Route } from "next";
import { Bell, MapPin, QrCode, Search, ShoppingCart, SlidersHorizontal, Wifi } from "lucide-react";
import { useCustomerStore } from "../store/customer-store";

interface HeaderDarkCardProps {
  tableId: string;
  showSearch?: boolean;
  onSearchChange?: (val: string) => void;
  searchValue?: string;
  unreadCount?: number;
}

export function HeaderDarkCard({
  tableId,
  showSearch = true,
  onSearchChange,
  searchValue = "",
  unreadCount = 1,
}: HeaderDarkCardProps) {
  const getCartItemCount = useCustomerStore((s) => s.getCartItemCount);
  const cartCount = getCartItemCount();

  return (
    <header className="relative w-full rounded-b-[24px] bg-[#09090B] px-4 pt-3 pb-4 text-white shadow-[0_4px_20px_rgba(0,0,0,0.25)]">
      {/* iOS Status Bar */}
      <div className="flex items-center justify-between px-1 py-1 text-[11px] font-semibold text-zinc-300 select-none">
        <span className="tracking-tight">9:41</span>
        <div className="flex items-center gap-1.5">
          {/* Signal 4 bars */}
          <div className="flex h-2.5 items-end gap-0.5">
            <span className="rounded-2xs h-1 w-0.5 bg-white" />
            <span className="rounded-2xs h-1.5 w-0.5 bg-white" />
            <span className="rounded-2xs h-2 w-0.5 bg-white" />
            <span className="rounded-2xs h-2.5 w-0.5 bg-white" />
          </div>
          <Wifi className="size-3 text-white" />
          {/* Battery with nub */}
          <div className="flex items-center">
            <div className="h-2.5 w-4 rounded-[3px] border border-white p-0.5">
              <div className="rounded-3xs h-full w-full bg-white" />
            </div>
            <div className="rounded-r-3xs ml-0.5 h-1 w-0.5 bg-white" />
          </div>
        </div>
      </div>

      {/* Location Row (Lokasi Meja & Icons) */}
      <div className="mt-2.5 flex items-center justify-between px-1">
        <div className="flex flex-col">
          <span className="text-[10px] font-medium tracking-wider text-zinc-400 uppercase">
            LOKASI MEJA
          </span>
          <div className="mt-0.5 flex items-center gap-1.5">
            <MapPin className="size-4 text-white" />
            <span className="text-[14px] font-semibold tracking-tight text-white">
              Meja {tableId} · JaMeja Dining
            </span>
          </div>
        </div>

        {/* Right Action Icons: Cart & Bell */}
        <div className="flex items-center gap-3">
          {/* Cart Icon with badge */}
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

          {/* Bell Icon with Red Dot */}
          <Link
            href={`/qr/${tableId}/notifications` as Route}
            className="relative flex size-8 items-center justify-center text-white transition-transform active:scale-90"
            aria-label="Notifikasi Meja"
          >
            <Bell className="size-5" />
            {unreadCount > 0 && (
              <span className="absolute top-0.5 right-1 size-2 rounded-full bg-[#EF4444] ring-2 ring-[#09090B]" />
            )}
          </Link>
        </div>
      </div>

      {/* Search Input Row + QR Scan Button */}
      {showSearch && (
        <div className="mt-3 flex items-center gap-2">
          {/* Search bar with sliders inside on right */}
          <div className="relative flex h-[38px] flex-1 items-center rounded-[14px] border border-zinc-800/90 bg-[#18181B] px-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
            <Search className="size-4 shrink-0 text-zinc-400" />
            <input
              type="text"
              placeholder="Cari hidangan favorit Anda..."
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

          {/* White square QR / Action button */}
          <Link
            href={`/qr/${tableId}/panggil` as Route}
            className="flex size-[38px] shrink-0 items-center justify-center rounded-[14px] bg-white text-[#09090B] shadow-sm transition-transform active:scale-95"
            title="Panggil Pelayan / Bantuan"
            aria-label="Panggil Pelayan"
          >
            <QrCode className="size-4.5" />
          </Link>
        </div>
      )}
    </header>
  );
}
