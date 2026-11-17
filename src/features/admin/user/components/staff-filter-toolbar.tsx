"use client";

import { Search } from "lucide-react";
import type { StaffFilterTab } from "../types";

interface StaffFilterToolbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedFilter: StaffFilterTab;
  onFilterChange: (filter: StaffFilterTab) => void;
  counts: {
    all: number;
    online: number;
    manager: number;
    kasir: number;
    waiter: number;
    kitchen: number;
    bar: number;
  };
}

export function StaffFilterToolbar({
  searchQuery,
  onSearchChange,
  selectedFilter,
  onFilterChange,
  counts,
}: StaffFilterToolbarProps) {
  const filterOptions: Array<{ key: StaffFilterTab; label: string; count: number }> = [
    { key: "Semua", label: "Semua", count: counts.all },
    { key: "Online", label: "Online", count: counts.online },
    { key: "Manager", label: "Manager", count: counts.manager },
    { key: "Kasir", label: "Kasir", count: counts.kasir },
    { key: "Waiter", label: "Waiter", count: counts.waiter },
    { key: "Kitchen", label: "Kitchen", count: counts.kitchen },
    { key: "Bar", label: "Bar", count: counts.bar },
  ];

  return (
    <div className="flex flex-col items-stretch justify-between gap-3 border-b border-[#E4E4E7] px-5 py-3.5 md:flex-row md:items-center">
      {/* Search Input with linear gradient border */}
      <div
        className="flex h-[34px] w-full items-center gap-2 rounded-[10px] bg-[#F8F8FA] px-2.5 transition-all md:w-[260px]"
        style={{
          border: "1px solid transparent",
          backgroundImage:
            "linear-gradient(#F8F8FA, #F8F8FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
          backgroundOrigin: "border-box",
          backgroundClip: "padding-box, border-box",
        }}
      >
        <Search className="h-3.5 w-3.5 shrink-0 text-[#71717A]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Cari nama, email, atau peran..."
          className="w-full bg-transparent text-[13px] text-[#09090B] placeholder:text-[#71717A] focus:outline-none"
        />
      </div>

      {/* Role Filter Pills */}
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-0.5">
        {filterOptions.map((opt) => {
          const isActive = selectedFilter === opt.key;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => onFilterChange(opt.key)}
              className={`flex h-[27px] cursor-pointer items-center justify-center rounded-full px-3 text-[12px] font-medium whitespace-nowrap transition-colors ${
                isActive
                  ? "border border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB]"
                  : "border border-transparent bg-[#F4F4F5] text-[#52525B] hover:text-[#09090B]"
              }`}
            >
              {opt.label} ({opt.count})
            </button>
          );
        })}
      </div>
    </div>
  );
}
