"use client";

import { MousePointerClick } from "lucide-react";

export function FloorLegend() {
  const items = [
    {
      label: "Available",
      swatch: "border-[#94A3B8] bg-gradient-to-b from-[#F8FAFC] to-[#F1F5F9]",
    },
    {
      label: "Occupied",
      swatch: "border-[#F59E0B] bg-gradient-to-b from-[#FFFBEB] to-[#FEF3C7]",
    },
    {
      label: "Reserved",
      swatch: "border-[#8B5CF6] bg-gradient-to-b from-[#F5F3FF] to-[#EDE9FE]",
    },
    {
      label: "Selected",
      swatch: "border-[#2563EB] bg-gradient-to-b from-[#EFF6FF] to-[#DBEAFE]",
    },
  ];

  return (
    <div className="flex items-center justify-between px-6 py-2.5 text-xs text-[#64748B] select-none">
      {/* Status Swatches */}
      <div className="flex items-center gap-4">
        {items.map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            <span className={`size-3.5 rounded-[4px] border ${item.swatch} shadow-2xs`} />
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
