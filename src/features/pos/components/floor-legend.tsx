"use client";

import { MousePointerClick, Sparkles } from "lucide-react";

interface FloorLegendProps {
  selectedTableNumber?: string | null;
}

export function FloorLegend({ selectedTableNumber }: FloorLegendProps) {
  const items = [
    {
      label: "Available",
      swatch: "border-[#94A3B8] bg-gradient-to-b from-[#F8FAFC] to-[#F1F5F9]",
    },
    {
      label: "Occupied (In use)",
      swatch: "border-[#F59E0B] bg-gradient-to-b from-[#FFFBEB] to-[#FEF3C7]",
    },
    {
      label: "Billed",
      swatch: "border-[#FB923C] bg-gradient-to-b from-[#FFF7ED] to-[#FFEDD5]",
    },
    {
      label: "Calling",
      swatch: "border-[#F43F5E] bg-gradient-to-b from-[#FFF1F2] to-[#FFE4E6]",
    },
    {
      label: "Reserved (Hold)",
      swatch: "border-[#8B5CF6] bg-gradient-to-b from-[#F5F3FF] to-[#EDE9FE]",
    },
    {
      label: "Dirty",
      swatch: "border-[#A8A29E] bg-gradient-to-b from-[#FAFAF9] to-[#E7E5E4]",
    },
    {
      label: "Blocked",
      swatch: "border-[#94A3B8] bg-gradient-to-b from-[#F1F5F9] to-[#E2E8F0]",
    },
    {
      label: "Selected",
      swatch: "border-[#2563EB] bg-gradient-to-b from-[#EFF6FF] to-[#DBEAFE]",
    },
  ];

  return (
    <div className="flex items-center justify-between px-6 py-2.5 text-xs select-none">
      {/* 8 Status Swatches (Exact Match to UI-KIT Floor Plan Status Legends) */}
      <div className="flex flex-wrap items-center gap-3.5">
        {items.map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            <span className={`size-3 rounded-[3px] border ${item.swatch} shadow-2xs`} />
            <span className="text-[11px] font-medium text-[#475569] dark:text-zinc-400">
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {/* Helper text on right: Dynamic if a table is selected */}
      {selectedTableNumber ? (
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#2563EB]">
          <Sparkles className="size-3 text-[#2563EB]" />
          <span>Table {selectedTableNumber} selected · Order detail</span>
        </div>
      ) : (
        <div className="flex items-center gap-1.5 text-[11px] text-[#71717A]">
          <MousePointerClick className="size-3 text-[#71717A]" />
          <span>Tap a table to open its order</span>
        </div>
      )}
    </div>
  );
}
