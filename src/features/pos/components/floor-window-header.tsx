"use client";

import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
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
    <header className="flex h-11 items-center justify-between border-b border-[#F1F5F9] px-6 select-none">
      {/* Left: Sidebar Toggle & Breadcrumbs */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleSidebar}
          title={isSidebarOpen ? "Tutup Sidebar Navigasi" : "Buka Sidebar Navigasi"}
          className="flex size-7 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#71717A] shadow-2xs transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B] dark:border-zinc-800 dark:bg-card dark:text-zinc-300"
        >
          {isSidebarOpen ? (
            <PanelLeftClose className="size-3.5" />
          ) : (
            <PanelLeftOpen className="size-3.5" />
          )}
        </button>

        <span className="text-xs font-medium text-[#64748B]">
          {selectedTableNumber
            ? `Table ${selectedTableNumber} · ${activeFloor}`
            : `Tables · ${activeFloor}`}
        </span>
      </div>

      {/* Right: Occupancy Counter */}
      <div className="text-xs font-medium text-[#64748B]">
        {occupiedCount} of {totalCount} occupied
      </div>
    </header>
  );
}
