"use client";

import { SearchInput } from "@/components/shared/search-input";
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
      {/* Search Input with specular gradient border */}
      <SearchInput
        value={searchQuery}
        onValueChange={onSearchChange}
        placeholder="Cari nama, email, atau peran..."
        className="w-full md:w-[260px]"
        inputClassName="h-[34px] rounded-[10px] bg-[#F8F8FA] text-[13px] text-[#09090B] placeholder:text-[#71717A]"
      />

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
                  ? "border-specular-status bg-[#EFF6FF] text-[#2563EB] [--specular-color:#2563EB]"
                  : "bg-[#F4F4F5] text-[#52525B] hover:text-[#09090B]"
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
