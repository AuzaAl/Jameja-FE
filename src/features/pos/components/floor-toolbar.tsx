"use client";

import { useState } from "react";
import { Plus, Inbox, X, Search } from "lucide-react";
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

const FLOORS: FloorZone[] = ["1st Floor", "2nd Floor", "Rooftop"];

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

  return (
    <div className="relative flex h-[54px] shrink-0 items-center gap-[8px] px-[23px] pt-[14px] pb-[4px] select-none">
      {/* Left: Segmented Floor Switch (34px height, 10px radius, #F4F4F5 well) */}
      <div className="flex h-[34px] items-center gap-[3px] rounded-[10px] bg-[#F4F4F5] p-[3px] dark:bg-zinc-800">
        {FLOORS.map((floor) => {
          const isActive = activeFloor === floor;

          return (
            <button
              key={floor}
              type="button"
              onClick={() => onFloorChange(floor)}
              className={cn(
                "inline-flex h-[28px] cursor-pointer items-center justify-center rounded-[7px] px-[14px] text-[12.5px] transition-all",
                isActive
                  ? "min-w-[116px] border border-[#E4E4E7] bg-white font-semibold text-[#09090B] shadow-[0_1px_3px_rgba(18,36,17,0.12)] dark:border-zinc-700 dark:bg-card dark:text-zinc-100"
                  : "font-medium text-[#71717A] hover:text-[#09090B] dark:text-zinc-400 dark:hover:text-zinc-200",
              )}
            >
              <span>{floor}</span>
            </button>
          );
        })}
      </div>

      {/* Center: Thin Horizontal Connecting Line */}
      <div className="mx-2 h-px flex-1 bg-[#E4E4E7] dark:bg-zinc-800" />

      {/* Right: Search, Add Table, Inbox */}
      <div className="flex items-center gap-[8px]">
        {/* Find a table input (200x34px, radius 10px) */}
        <div className="relative">
          <div className="relative flex items-center">
            <Search
              className={cn(
                "pointer-events-none absolute left-[11px] size-[13px] transition-colors",
                searchQuery || isSearchFocused ? "text-[#2563EB]" : "text-[#64748B]",
              )}
            />

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
              placeholder="Find a table"
              className={cn(
                "h-[34px] w-[200px] rounded-[10px] border bg-white pr-7 pl-[32px] text-[12.5px] text-[#09090B] transition-all placeholder:text-[#64748B] focus:outline-none dark:bg-card dark:text-zinc-100",
                searchQuery.trim().length > 0
                  ? "border-[#2563EB] font-medium ring-2 ring-[#2563EB]/20"
                  : isSearchFocused
                    ? "border-[#2563EB] ring-2 ring-[#2563EB]/20"
                    : "border-[#E2E8F0] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 dark:border-zinc-700",
              )}
            />

            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-2 flex size-4.5 cursor-pointer items-center justify-center rounded-full text-[#94A3B8] transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800"
                title="Hapus Pencarian"
              >
                <X className="size-3" />
              </button>
            )}
          </div>

          {/* Search suggestions dropdown */}
          {isSearchFocused && searchQuery.trim() && (
            <div className="absolute top-10 right-0 z-50 w-64 rounded-[12px] border border-[#E4E4E7] bg-white p-1.5 shadow-xl dark:border-zinc-800 dark:bg-card">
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
                      className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-[#F8FAFC] dark:hover:bg-zinc-800"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#0F172A] dark:text-zinc-100">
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

        {/* + Add Table Button (101x34px, Obsidian linear gradient) */}
        <button
          type="button"
          onClick={onOpenAddTableModal}
          style={{
            background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
          }}
          className="flex h-[34px] cursor-pointer items-center gap-[5px] rounded-[12px] px-[12px] text-[12.5px] font-medium text-white shadow-[0_2px_6px_rgba(10,10,10,0.16)] transition hover:opacity-95 active:scale-[0.98]"
        >
          <Plus className="size-[13px] stroke-[2.2]" />
          <span>Add table</span>
        </button>

        {/* Inbox Button (89.5x34px, radius 8px, red notification dot on icon) */}
        <button
          type="button"
          onClick={onOpenInbox}
          className="flex h-[34px] cursor-pointer items-center gap-[8px] rounded-[8px] border border-[#E4E4E7] bg-white px-[14px] text-[12.5px] font-medium text-[#09090B] transition-colors hover:bg-[#F8FAFC] dark:border-zinc-800 dark:bg-card dark:text-zinc-200"
        >
          <span className="relative flex items-center justify-center">
            <Inbox className="size-[15px] text-[#09090B] dark:text-zinc-200" />
            {unreadInboxCount > 0 && (
              <span
                aria-label={`${unreadInboxCount} notifikasi belum dibaca`}
                className="absolute -top-[3px] -right-[3px] size-[7px] rounded-full bg-[#EF4444] ring-1 ring-white"
              />
            )}
          </span>
          <span>Inbox</span>
        </button>
      </div>
    </div>
  );
}
