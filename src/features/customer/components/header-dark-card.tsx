"use client";

import Link from "next/link";
import type { Route } from "next";
import { Bell, MapPin, Search, ShoppingCart, X } from "lucide-react";
import { useQrRoute } from "../qr-context";
import { useCustomerStore } from "../store/customer-store";

interface HeaderDarkCardProps {
  tableId: string;
  displayTableCode?: string;
  outletName?: string;
  showSearch?: boolean;
  onSearchChange?: (val: string) => void;
  searchValue?: string;
  searchPlaceholder?: string;
  unreadCount?: number;
  showCart?: boolean;
}

export function HeaderDarkCard({
  tableId,
  displayTableCode,
  outletName,
  showSearch = true,
  onSearchChange,
  searchValue = "",
  searchPlaceholder = "Cari hidangan atau minuman...",
  unreadCount = 0,
  showCart = true,
}: HeaderDarkCardProps) {
  const qrRoute = useQrRoute(tableId);
  const getCartItemCount = useCustomerStore((s) => s.getCartItemCount);
  const cartCount = getCartItemCount();
  const formattedTable = displayTableCode ?? qrRoute.tableCode;
  const resolvedOutlet = outletName ?? qrRoute.outlet?.name ?? "JaMeja";

  return (
    <header className="relative w-full rounded-b-[22px] bg-[#09090B] px-4 pt-4 pb-4 text-white shadow-[0_4px_20px_rgba(0,0,0,0.22)]">
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="text-[10px] font-medium tracking-wider text-zinc-400 uppercase">
            LOKASI MEJA
          </span>
          <div className="mt-0.5 flex min-w-0 items-center gap-1.5">
            <MapPin className="size-3.5 shrink-0 text-white" />
            <span className="truncate text-[14px] font-semibold tracking-tight text-white">
              Meja {formattedTable} · {resolvedOutlet}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {showCart && (
            <Link
              href={qrRoute.buildPath("cart") as Route}
              className="relative flex size-9 items-center justify-center rounded-full text-white transition-transform hover:bg-white/10 active:scale-90"
              aria-label="Keranjang Meja"
            >
              <ShoppingCart className="size-5" />
              {cartCount > 0 && (
                <span className="absolute top-0.5 right-0.5 flex size-4 items-center justify-center rounded-full bg-[#F59E0B] font-mono text-[9.5px] font-semibold text-white ring-2 ring-[#09090B]">
                  {cartCount}
                </span>
              )}
            </Link>
          )}

          <Link
            href={qrRoute.buildPath("notifications") as Route}
            className="relative flex size-9 items-center justify-center rounded-full text-white transition-transform hover:bg-white/10 active:scale-90"
            aria-label="Notifikasi Meja"
          >
            <Bell className="size-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-[#EF4444] ring-2 ring-[#09090B]" />
            )}
          </Link>
        </div>
      </div>

      {showSearch && (
        <div className="mt-3 flex items-center">
          <div className="border-specular-status relative flex h-[40px] flex-1 items-center rounded-[12px] bg-[#18181B] px-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] [--specular-color:#3F3F46]">
            <Search className="size-4 shrink-0 text-zinc-400" />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
              className="h-full w-full bg-transparent px-2.5 text-[13px] text-white placeholder:text-zinc-500 focus:outline-none"
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => onSearchChange?.("")}
                aria-label="Hapus pencarian"
                className="flex size-6 shrink-0 items-center justify-center rounded-full text-zinc-400 hover:text-white"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
