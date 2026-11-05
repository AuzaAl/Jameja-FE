"use client";

import { PanelLeftOpen } from "lucide-react";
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
      {/* Left: Breadcrumbs & Optional Toggle */}
      <div className="flex items-center gap-2.5">
        {!isSidebarOpen && (
          <button
            type="button"
            onClick={onToggleSidebar}
            title="Buka Navigasi"
            className="flex h-6 w-6 items-center justify-center rounded-md bg-[#075A14] text-white shadow-xs transition-opacity hover:opacity-90"
          >
            <PanelLeftOpen className="size-3.5" />
          </button>
        )}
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
