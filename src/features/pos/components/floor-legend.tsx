"use client";

import { MousePointerClick } from "lucide-react";

export function FloorLegend() {
  const items = [
    {
      label: "Available",
      swatch: "border-[#94A3B8] bg-[#F8FAFC]",
    },
    {
      label: "Occupied",
      swatch: "border-[#F59E0B] bg-[#FEF3C7]",
    },
    {
      label: "Reserved",
      swatch: "border-[#818CF8] bg-[#EEF2FF]",
    },
    {
      label: "Selected",
      swatch: "border-[#2563EB] bg-[#EFF6FF]",
    },
  ];

  return (
    <div className="flex items-center justify-between px-6 py-2.5 text-xs text-[#64748B] select-none">
      {/* Status Swatches */}
      <div className="flex items-center gap-4">
        {items.map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            <span className={`size-3 rounded-[3px] border ${item.swatch}`} />
            <span className="text-[12px] font-medium text-[#475569]">{item.label}</span>
          </div>
        ))}
      </div>

      {/* Helper text on right */}
      <div className="flex items-center gap-1.5 text-[11px] text-[#94A3B8]">
        <MousePointerClick className="size-3 text-[#94A3B8]" />
        <span>Tap a table to open its order</span>
      </div>
    </div>
  );
}
