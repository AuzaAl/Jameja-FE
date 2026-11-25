"use client";

import { SearchInput } from "@/components/shared/search-input";
import type { TransactionFilterTab } from "../types";

interface TransaksiFilterToolbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedFilter: TransactionFilterTab;
  onFilterChange: (filter: TransactionFilterTab) => void;
  counts: {
    all: number;
    lunas: number;
    openBill: number;
    void: number;
    refund: number;
  };
}

export function TransaksiFilterToolbar({
  searchQuery,
  onSearchChange,
  selectedFilter,
  onFilterChange,
  counts,
}: TransaksiFilterToolbarProps) {
  const filterOptions: Array<{ key: TransactionFilterTab; label: string; count: number }> = [
    { key: "Semua", label: "Semua", count: counts.all },
    { key: "Lunas", label: "Lunas", count: counts.lunas },
    { key: "Open Bill", label: "Open Bill", count: counts.openBill },
    { key: "Void", label: "Void", count: counts.void },
    { key: "Refund", label: "Refund", count: counts.refund },
  ];

  return (
    <div className="flex flex-col items-stretch justify-between gap-3 border-b border-[#E4E4E7] px-5 py-3.5 md:flex-row md:items-center">
      {/* Search Input */}
      <SearchInput
        value={searchQuery}
        onValueChange={onSearchChange}
        placeholder="Cari kode order, meja, tamu, atau kasir..."
        className="w-full md:w-[290px]"
        inputClassName="h-[34px] rounded-[10px] bg-[#F8F8FA] text-[13px] text-[#09090B] placeholder:text-[#71717A]"
      />

      {/* Status Filter Pills */}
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
