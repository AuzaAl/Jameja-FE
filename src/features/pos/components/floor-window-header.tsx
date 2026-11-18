"use client";

import Image from "next/image";
import type { FloorZone } from "../types";

interface FloorWindowHeaderProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  activeFloor: FloorZone;
  occupiedCount: number;
  totalCount: number;
  selectedTableNumber?: string | null;
}

export function FloorWindowHeader({
  isSidebarOpen,
  onToggleSidebar,
  activeFloor,
  occupiedCount,
  totalCount,
  selectedTableNumber,
}: FloorWindowHeaderProps) {
  return (
    <header className="flex h-[52px] shrink-0 items-center justify-between border-b border-[#E4E4E7] bg-white px-[23px] select-none dark:border-zinc-800 dark:bg-zinc-950">
      {/* Left: Re-open Sidebar Button (only when collapsed) + Title */}
      <div className="flex items-center gap-3">
        {!isSidebarOpen && (
          <>
            <button
              type="button"
              onClick={onToggleSidebar}
              title="Buka Sidebar Navigasi"
              className="flex h-[26.5px] w-[28px] cursor-pointer items-center justify-center overflow-hidden rounded-[6px] bg-[#131415] transition hover:opacity-90 active:scale-95"
            >
              <Image
                src="/images/auth/JamejaLogo.png"
                alt="JaMeja"
                width={26}
                height={26}
                className="size-[26px] object-contain"
              />
            </button>
            <span className="h-[14px] w-px bg-[#E4E4E7] dark:bg-zinc-800" />
          </>
        )}

        <span className="text-[13px] font-medium text-[#5F7261] dark:text-zinc-400">
          {selectedTableNumber
            ? `Table ${selectedTableNumber} · ${activeFloor}`
            : `Tables · ${activeFloor}`}
        </span>
      </div>

      {/* Right: Occupancy Counter */}
      <div className="text-[12.5px] font-medium text-[#71717A] tabular-nums">
        {occupiedCount} of {totalCount} occupied
      </div>
    </header>
  );
}
