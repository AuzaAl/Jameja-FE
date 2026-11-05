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
      {/* Left: Segmented Floor Switch */}
      <div className="flex items-center rounded-xl bg-[#F1F5F9] p-1 shadow-2xs">
        {FLOORS.map((floor) => {
          const isActive = activeFloor === floor;
          const hasBadge = floor === "2nd Floor";

          return (
            <button
              key={floor}
              type="button"
              onClick={() => onFloorChange(floor)}
              className={cn(
                "inline-flex items-center rounded-lg px-4 py-1.5 text-xs font-medium transition-all",
                isActive
                  ? "bg-white font-semibold text-[#0F172A] shadow-xs"
                  : "text-[#64748B] hover:text-[#0F172A]",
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
      <div className="mx-4 h-px flex-1 bg-[#E2E8F0]" />

      {/* Right: Search, Add Table, Inbox */}
      <div className="flex items-center gap-2.5">
        {/* Search input with live suggestion & clear button */}
        <div className="relative">
          <div className="relative flex items-center">
            <span
              className={cn(
                "pointer-events-none absolute left-3 flex items-center transition-colors",
                searchQuery || isSearchFocused ? "text-[#2563EB]" : "text-[#94A3B8]",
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
                "h-8.5 w-48 rounded-xl border bg-white pr-7 pl-8.5 text-xs text-[#0F172A] shadow-2xs transition-all placeholder:text-[#94A3B8] focus:outline-none",
                searchQuery.trim().length > 0
                  ? "w-52 border-[#2563EB] font-bold ring-2 ring-[#2563EB]/20"
                  : isSearchFocused
                    ? "border-[#2563EB] ring-2 ring-[#2563EB]/20"
                    : "border-[#E2E8F0] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20",
              )}
            />

            {/* Clear Button (X) */}
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-2 flex size-4.5 items-center justify-center rounded-full text-[#94A3B8] transition-colors hover:bg-zinc-100 hover:text-zinc-700"
                title="Hapus Pencarian"
              >
                <X className="size-3" />
              </button>
            )}
          </div>

          {/* Search suggestions dropdown (State 7) */}
          {isSearchFocused && searchQuery.trim() && (
            <div className="absolute top-10 right-0 z-50 w-64 rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-xl">
              <div className="px-2 py-1 text-[10px] font-semibold text-[#64748B] uppercase">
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
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-[#F8FAFC]"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#0F172A]">{t.number}</span>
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

        {/* + Add Table Button */}
        <button
          type="button"
          onClick={onOpenAddTableModal}
          className="flex h-8.5 items-center gap-1.5 rounded-xl bg-[#0F172A] px-3.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-black"
        >
          <Plus className="size-3.5" />
          <span>Add table</span>
        </button>

        {/* Inbox Button */}
        <button
          type="button"
          onClick={onOpenInbox}
          className="flex h-8.5 items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3 text-xs font-medium text-[#0F172A] shadow-2xs transition-colors hover:bg-[#F8FAFC]"
        >
          <Inbox className="size-3.5 text-[#64748B]" />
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
