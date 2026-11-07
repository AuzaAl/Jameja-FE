"use client";

import Link from "next/link";
import type { Route } from "next";
import { Bell, MapPin, QrCode, Search, Wifi } from "lucide-react";

interface HeaderDarkCardProps {
  tableId: string;
  showSearch?: boolean;
  onSearchChange?: (val: string) => void;
  searchValue?: string;
  unreadCount?: number;
  children?: React.ReactNode;
}

export function HeaderDarkCard({
  tableId,
  showSearch = true,
  onSearchChange,
  searchValue = "",
  unreadCount = 1,
  children,
}: HeaderDarkCardProps) {
  return (
    <header className="relative w-full rounded-b-[24px] bg-[#09090B] px-5 pt-3 pb-5 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.15),0_4px_20px_rgba(0,0,0,0.18)]">
      {/* iOS Status Bar */}
      <div className="flex items-center justify-between py-1 text-[11px] text-zinc-300">
        <span className="font-semibold tracking-tight">9:41</span>
        <div className="flex items-center gap-1.5">
          {/* Signal bars */}
          <div className="flex h-2.5 items-end gap-0.5">
            <span className="rounded-2xs h-1 w-0.5 bg-white" />
            <span className="rounded-2xs h-1.5 w-0.5 bg-white" />
            <span className="rounded-2xs h-2 w-0.5 bg-white" />
            <span className="rounded-2xs h-2.5 w-0.5 bg-white" />
          </div>
          <Wifi className="size-3" />
          {/* Battery */}
          <div className="flex items-center">
            <div className="h-2.5 w-4 rounded-[2px] border border-white/80 p-0.5">
              <div className="rounded-3xs h-full w-full bg-white" />
            </div>
            <div className="rounded-r-3xs ml-0.5 h-1 w-0.5 bg-white/80" />
          </div>
        </div>
      </div>

      {/* Location / Outlet & Table Header Row */}
      <div className="mt-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex size-7 items-center justify-center rounded-lg bg-[#18181B] text-[#F59E0B] shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">
            <MapPin className="size-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[14px] font-semibold tracking-tight text-white">
                JaMeja Resto
              </span>
              <span className="rounded-md bg-[#FEF3C7] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#78350F]">
                Meja {tableId}
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">Pesan langsung dari mejamu</p>
          </div>
        </div>

        {/* Notifications Icon Button */}
        <Link
          href={`/qr/${tableId}/notifications` as Route}
          className="relative flex size-9 items-center justify-center rounded-xl bg-[#18181B] text-zinc-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] transition-colors hover:text-white active:scale-95"
          aria-label="Notifikasi Meja"
        >
          <Bell className="size-4" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-[#F59E0B] ring-2 ring-[#09090B]" />
          )}
        </Link>
      </div>

      {/* Optional Search and Scan Input */}
      {showSearch && (
        <div className="mt-3 flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Cari hidangan favorit..."
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
              className="w-full rounded-xl border border-zinc-800/80 bg-[#18181B] py-2.5 pr-3.5 pl-10 text-[13px] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] placeholder:text-zinc-500 focus:border-[#F59E0B] focus:outline-none"
            />
          </div>
          <Link
            href={`/qr/${tableId}/panggil` as Route}
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-zinc-800/80 bg-[#18181B] text-zinc-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-colors hover:text-[#F59E0B] active:scale-95"
            title="Panggil Pelayan"
          >
            <QrCode className="size-4" />
          </Link>
        </div>
      )}

      {children}
    </header>
  );
}
