"use client";

import { useState } from "react";
import { Plus, Inbox, X } from "lucide-react";
import { SearchIcon } from "@/components/icons/animated";
import type { FloorTable, FloorZone } from "../types";
import { cn } from "@/lib/utils";

interface FloorToolbarProps {
  activeFloor: FloorZone;
  onFloorChange: (floor: FloorZone) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filteredTables: FloorTable[];
  onSelectSearchedTable: (table: FloorTable) => void;
  onOpenAddTableModal: () => void;
  onOpenInbox: () => void;
  unreadInboxCount: number;
}

export function FloorToolbar({
  activeFloor,
  onFloorChange,
  searchQuery,
  onSearchChange,
  filteredTables,
  onSelectSearchedTable,
  onOpenAddTableModal,
  onOpenInbox,
  unreadInboxCount,
}: FloorToolbarProps) {
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const FLOORS: FloorZone[] = ["1st Floor", "2nd Floor", "Rooftop"];

  return (
    <div className="relative flex items-center px-6 pt-3 pb-1 select-none">
      {/* Left: Segmented Floor Switch (UI-KIT Standard: 36px Height, 10px Radius well) */}
      <div className="flex h-9 items-center rounded-[10px] bg-[#F4F4F5] p-[3px] shadow-2xs dark:bg-zinc-800">
        {FLOORS.map((floor) => {
          const isActive = activeFloor === floor;
          const hasBadge = floor === "2nd Floor";

          return (
            <button
              key={floor}
              type="button"
              onClick={() => onFloorChange(floor)}
              className={cn(
                "inline-flex h-[30px] items-center rounded-[8px] px-3.5 text-xs transition-all",
                isActive
                  ? "border border-[#E4E4E7] bg-white font-semibold text-[#09090B] shadow-xs dark:border-zinc-700 dark:bg-card dark:text-zinc-100"
                  : "font-medium text-[#64748B] hover:text-[#09090B] dark:text-zinc-400 dark:hover:text-zinc-200",
              )}
            >
              <span>{floor}</span>
              {hasBadge && (
                <span className="ml-1.5 inline-flex size-4 items-center justify-center rounded-full bg-[#DBEAFE] text-[10px] font-bold text-[#2563EB]">
                  1
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Center: Thin Horizontal Connecting Line */}
      <div className="mx-4 h-px flex-1 bg-[#E4E4E7] dark:bg-zinc-800" />

      {/* Right: Search, Add Table, Inbox */}
      <div className="flex items-center gap-2.5">
        {/* Search input with live suggestion & clear button (UI-KIT 36px Height) */}
        <div className="relative">
          <div className="relative flex items-center">
            <span
              className={cn(
                "pointer-events-none absolute left-3 flex items-center transition-colors",
                searchQuery || isSearchFocused ? "text-[#2563EB]" : "text-[#71717A]",
              )}
            >
              <SearchIcon size={14} />
            </span>

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
              placeholder="Find a table"
              className={cn(
                "h-9 w-48 rounded-[10px] border bg-white pr-7 pl-8.5 text-xs text-[#0F172A] shadow-2xs transition-all placeholder:text-[#94A3B8] focus:outline-none dark:bg-card dark:text-zinc-100",
                searchQuery.trim().length > 0
                  ? "w-52 border-[#2563EB] font-bold ring-2 ring-[#2563EB]/20"
                  : isSearchFocused
                    ? "border-[#2563EB] ring-2 ring-[#2563EB]/20"
                    : "border-[#E4E4E7] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 dark:border-zinc-700",
              )}
            />

            {/* Clear Button (X) */}
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-2 flex size-4.5 items-center justify-center rounded-full text-[#94A3B8] transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800"
                title="Hapus Pencarian"
              >
                <X className="size-3" />
              </button>
            )}
          </div>

          {/* Search suggestions dropdown (State 7) */}
          {isSearchFocused && searchQuery.trim() && (
            <div className="absolute top-11 right-0 z-50 w-64 rounded-xl border border-[#E4E4E7] bg-white p-1.5 shadow-xl dark:border-zinc-800 dark:bg-card">
              <div className="px-2 py-1 text-[10px] font-semibold text-[#71717A] uppercase">
                Hasil Pencarian ({filteredTables.length})
              </div>
              {filteredTables.length === 0 ? (
                <div className="px-3 py-2 text-xs text-[#94A3B8]">
                  Tidak ada meja dengan kata kunci &quot;{searchQuery}&quot;
                </div>
              ) : (
                <div className="max-h-48 overflow-y-auto">
                  {filteredTables.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onMouseDown={() => onSelectSearchedTable(t)}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-[#F8FAFC] dark:hover:bg-zinc-800"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#0F172A] dark:text-zinc-100">
                          {t.number}
                        </span>
                        <span className="text-[11px] text-[#64748B]">· {t.capacity} seats</span>
                      </div>
                      <span className="text-[10px] text-[#64748B]">{t.zone}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* + Add Table Button (UI-KIT Action Button: Height 36px, Radius 10px, Black) */}
        <button
          type="button"
          onClick={onOpenAddTableModal}
          className="flex h-9 items-center gap-1.5 rounded-[10px] bg-[#0A0A0A] px-3.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-black active:scale-[0.99]"
        >
          <Plus className="size-3.5" />
          <span>Add table</span>
        </button>

        {/* Inbox Button (UI-KIT Secondary Action: Height 36px, Radius 10px, White) */}
        <button
          type="button"
          onClick={onOpenInbox}
          className="flex h-9 items-center gap-1.5 rounded-[10px] border border-[#E4E4E7] bg-white px-3 text-xs font-medium text-[#0F172A] shadow-2xs transition-colors hover:bg-[#F8FAFC] dark:border-zinc-800 dark:bg-card dark:text-zinc-200"
        >
          <Inbox className="size-3.5 text-[#71717A]" />
          <span>Inbox</span>
          {unreadInboxCount > 0 && (
            <span className="flex size-4 items-center justify-center rounded-full bg-[#E11D48] text-[9px] font-bold text-white">
              {unreadInboxCount}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
