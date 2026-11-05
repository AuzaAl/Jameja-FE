"use client";

import type { TableStatus } from "../types";

interface LegendItem {
  status: TableStatus;
  label: string;
  fill: string;
  stroke: string;
}

export function FloorLegend() {
  const LEGENDS: LegendItem[] = [
    {
      status: "AVAILABLE",
      label: "Available",
      fill: "bg-[#F8FAFC] dark:bg-zinc-800",
      stroke: "border-[#94A3B8]",
    },
    {
      status: "OCCUPIED",
      label: "Occupied",
      fill: "bg-[#FEF3C7] dark:bg-amber-950/70",
      stroke: "border-[#D97706]",
    },
    {
      status: "BILLED",
      label: "Billed",
      fill: "bg-[#FFE4E6] dark:bg-rose-950/70",
      stroke: "border-[#E11D48]",
    },
    {
      status: "CALLING",
      label: "Calling",
      fill: "bg-[#FEF08A] dark:bg-yellow-950/70",
      stroke: "border-[#CA8A04]",
    },
    {
      status: "RESERVED",
      label: "Reserved",
      fill: "bg-[#EDE9FE] dark:bg-purple-950/70",
      stroke: "border-[#7C3AED]",
    },
    {
      status: "DIRTY",
      label: "Dirty",
      fill: "bg-[#F1F5F9] dark:bg-slate-800",
      stroke: "border-[#64748B]",
    },
    {
      status: "BLOCKED",
      label: "Blocked",
      fill: "bg-[#E2E8F0] dark:bg-zinc-700",
      stroke: "border-[#94A3B8]",
    },
    {
      status: "SELECTED",
      label: "Selected",
      fill: "bg-[#075A14] text-white",
      stroke: "border-[#075A14]",
    },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 px-4 py-2 text-xs sm:px-6">
      {/* Swatches List */}
      <div className="flex flex-wrap items-center gap-3.5 sm:gap-4">
        {LEGENDS.map((item) => (
          <div key={item.status} className="flex items-center gap-1.5">
            <span
              className={`inline-block size-2.5 rounded-[3px] border ${item.stroke} ${item.fill}`}
            />
            <span className="text-[12px] font-medium text-[#475569] dark:text-muted-foreground">
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {/* Helper text */}
      <span className="hidden text-[11px] text-[#94A3B8] sm:inline">
        Tap a table to open its order
      </span>
    </div>
  );
}
