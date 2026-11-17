"use client";

import { Search } from "lucide-react";
import type { TableArea } from "../types";

interface MejaFilterToolbarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedArea: TableArea;
  onAreaChange: (area: TableArea) => void;
  counts: {
    all: number;
    lantai1: number;
    lantai2: number;
    terrace: number;
  };
}

export function MejaFilterToolbar({
  searchQuery,
  onSearchChange,
  selectedArea,
  onAreaChange,
  counts,
}: MejaFilterToolbarProps) {
  const filterOptions: Array<{ key: TableArea; label: string }> = [
    { key: "Semua", label: `Semua (${counts.all})` },
    { key: "Lantai 1", label: `Lantai 1 (${counts.lantai1})` },
    { key: "Lantai 2", label: `Lantai 2 (${counts.lantai2})` },
    { key: "Terrace", label: `Terrace (${counts.terrace})` },
  ];

  return (
    <div className="flex flex-col items-stretch justify-between gap-3 p-4 select-none md:flex-row md:items-center lg:px-5 lg:py-4">
      {/* Search Input (Figcraft: size 280x34, bg #F8F8FA, rounded 10px, gradient border) */}
      <div className="relative w-full md:w-[280px]">
        <div
          className="flex h-[34px] w-full items-center gap-2 rounded-[10px] bg-[#F8F8FA] px-3 transition-colors focus-within:bg-white"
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
            placeholder="Cari nomor meja atau area..."
            className="w-full bg-transparent text-[13px] text-[#09090B] outline-none placeholder:text-[#71717A]"
          />
        </div>
      </div>

      {/* Area Filter Pills (Figcraft: gap 6px, rounded-full) */}
      <div className="flex flex-wrap items-center gap-1.5 self-start md:self-center">
        {filterOptions.map((opt) => {
          const isActive = selectedArea === opt.key;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => onAreaChange(opt.key)}
              className={`flex h-[27px] items-center justify-center rounded-full px-3 text-[12px] transition-all ${
                isActive
                  ? "border border-blue-200/60 bg-[#EFF6FF] font-semibold text-[#2563EB] shadow-2xs"
                  : "bg-[#F4F4F5] font-medium text-[#52525B] hover:bg-zinc-200/80"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
