"use client";

import { useState } from "react";
import { LayoutGroup, motion } from "motion/react";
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
  isInboxOpen?: boolean;
  /** Role waiter membatasi fitur manajemen tata letak master meja (+ Add table). */
  canAddTable?: boolean;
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
  isInboxOpen = false,
  canAddTable = true,
}: FloorToolbarProps) {
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  return (
    <div className="relative flex h-[54px] shrink-0 items-center gap-[8px] px-[23px] pt-[14px] pb-[4px] select-none">
      {/* Left: Smooth Morphing Segmented Floor Switch (34px height, 10px radius, #F4F4F5 well) */}
      <LayoutGroup id="pos-floor-switcher">
        <div
          role="tablist"
          aria-label="Pilih Lantai Meja"
          className="relative flex h-[34px] items-center gap-[2px] rounded-[10px] bg-[#F4F4F5] p-[3px] dark:bg-zinc-800"
        >
          {FLOORS.map((floor) => {
            const isActive = activeFloor === floor;

            return (
              <button
                key={floor}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onFloorChange(floor)}
                className={cn(
                  "relative inline-flex h-[28px] min-w-[96px] cursor-pointer items-center justify-center rounded-[8px] px-[14px] text-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]",
                  isActive
                    ? "font-semibold text-[#09090B] dark:text-zinc-100"
                    : "font-medium text-[#71717A] hover:text-[#09090B] dark:text-zinc-400 dark:hover:text-zinc-200",
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="pos-floor-active-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 35, mass: 0.85 }}
                    className="pointer-events-none absolute inset-0 z-0 rounded-[8px] border border-[#E4E4E7]/90 bg-white shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_1px_3px_rgba(18,36,17,0.1)] dark:border-zinc-700 dark:bg-card"
                  />
                )}
                <span className="relative z-10 whitespace-nowrap">{floor}</span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      {/* Center: Thin Horizontal Connecting Line */}
      <div className="mx-2 h-px flex-1 bg-[#E4E4E7] dark:bg-zinc-800" />

      {/* Right: Search, Add Table (non-waiter), Inbox */}
      <div className="flex items-center gap-[8px]">
        {/* Find a table input (200x34px, radius 10px) */}
        <div className="relative">
          <div className="relative flex items-center">
            <Search
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute left-[11px] z-10 size-[13px] transition-colors",
                searchQuery || isSearchFocused ? "text-[#2563EB]" : "text-[#64748B]",
              )}
            />

            <input
              type="text"
              aria-label="Cari meja berdasarkan nomor atau area"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setTimeout(() => setIsSearchFocused(false), 180)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && filteredTables.length > 0) {
                  e.preventDefault();
                  onSelectSearchedTable(filteredTables[0]);
                  setIsSearchFocused(false);
                } else if (e.key === "Escape") {
                  onSearchChange("");
                  setIsSearchFocused(false);
                  e.currentTarget.blur();
                }
              }}
              placeholder="Find a table"
              className={cn(
                "h-[34px] w-[200px] rounded-[10px] bg-white pr-7 pl-[32px] text-xs text-[#09090B] transition-all placeholder:text-[#64748B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/25 dark:bg-card dark:text-zinc-100",
                searchQuery.trim().length > 0 || isSearchFocused
                  ? "border-specular-status font-medium ring-2 ring-[#2563EB]/20 [--specular-color:#2563EB]"
                  : "border-specular-neutral",
              )}
            />

            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Hapus pencarian meja"
                className="absolute right-2 z-10 flex size-4.5 cursor-pointer items-center justify-center rounded-full text-[#94A3B8] transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800"
                title="Hapus Pencarian"
              >
                <X className="size-3" />
              </button>
            )}
          </div>

          {/* Search suggestions dropdown */}
          {isSearchFocused && searchQuery.trim() && (
            <div className="border-specular-neutral absolute top-10 right-0 z-50 w-64 rounded-[12px] bg-white p-1.5 shadow-[0_8px_20px_-4px_rgba(9,9,11,0.12)] dark:bg-card">
              <div className="px-2 py-1 text-[11px] font-semibold text-[#71717A] uppercase">
                Hasil Pencarian ({filteredTables.length})
              </div>
              {filteredTables.length === 0 ? (
                <div className="px-3 py-2 text-xs text-[#64748B]">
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
                        <span className="text-[11px] text-[#64748B] tabular-nums">
                          · {t.capacity} seats
                        </span>
                      </div>
                      <span className="text-[11px] text-[#64748B]">{t.zone}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* + Add Table Button (dibatasi pada role waiter) */}
        {canAddTable && (
          <button
            type="button"
            onClick={onOpenAddTableModal}
            style={{
              background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
            }}
            className="border-specular-primary flex h-[34px] cursor-pointer items-center gap-[5px] rounded-[10px] px-[12px] text-xs font-semibold text-white shadow-[0_2px_6px_rgba(10,10,10,0.16)] transition hover:opacity-95 active:scale-[0.98]"
          >
            <Plus className="size-[13px] stroke-[2.2]" />
            <span>Add table</span>
          </button>
        )}

        {/* Inbox Button (89.5x34px, radius 8px, red notification dot on icon) */}
        <button
          type="button"
          onClick={onOpenInbox}
          aria-pressed={isInboxOpen}
          className={cn(
            "flex h-[34px] cursor-pointer items-center gap-[8px] rounded-[8px] px-[14px] text-xs font-medium transition-colors",
            isInboxOpen
              ? "border-specular-status bg-[#EFF6FF] font-semibold text-[#1D4ED8] [--specular-color:#2563EB]"
              : "border-specular-neutral bg-white text-[#09090B] hover:bg-[#F8FAFC] dark:bg-card dark:text-zinc-200",
          )}
        >
          <span className="relative flex items-center justify-center">
            <Inbox
              className={cn(
                "size-[15px]",
                isInboxOpen ? "text-[#2563EB]" : "text-[#09090B] dark:text-zinc-200",
              )}
            />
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
