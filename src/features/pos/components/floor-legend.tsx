"use client";

import { MousePointerClick, Sparkles } from "lucide-react";

interface FloorLegendProps {
  selectedTableNumber?: string | null;
}

const LEGEND_ITEMS = [
  {
    label: "Available",
    swatchBg: "#F1F5F9",
    swatchBorder: "#94A3B8",
    labelColor: "#0F172A",
  },
  {
    label: "Occupied",
    swatchBg: "#FEF3C7",
    swatchBorder: "#F59E0B",
    labelColor: "#78350F",
  },
  {
    label: "Reserved",
    swatchBg: "#EDE9FE",
    swatchBorder: "#8B5CF6",
    labelColor: "#4C1D95",
  },
  {
    label: "Selected",
    swatchBg: "#DBEAFE",
    swatchBorder: "#2563EB",
    labelColor: "#1E3A8A",
  },
] as const;

export function FloorLegend({ selectedTableNumber }: FloorLegendProps) {
  return (
    <div className="flex h-[36px] shrink-0 items-center justify-between px-[23px] py-1.5 text-xs select-none">
      {/* 4 Core Legend Swatches matching Figcraft 4294970020 */}
      <div className="flex flex-wrap items-center gap-[16px]">
        {LEGEND_ITEMS.map((item) => (
          <div key={item.label} className="flex items-center gap-[6px]">
            <span
              style={{
                backgroundColor: item.swatchBg,
                borderColor: item.swatchBorder,
              }}
              className="size-[11px] rounded-[3px] border"
            />
            <span
              style={{ color: item.labelColor }}
              className="text-[12px] leading-none font-medium"
            >
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {/* Right Helper Hint */}
      {selectedTableNumber ? (
        <div className="flex items-center gap-[5px] text-[11.5px] font-medium text-[#2563EB]">
          <Sparkles className="size-[12px] text-[#2563EB]" />
          <span>Table {selectedTableNumber} selected · Order detail</span>
        </div>
      ) : (
        <div className="flex items-center gap-[5px] text-[11.5px] font-normal text-[#64748B]">
          <MousePointerClick className="size-[12px] text-[#64748B]" />
          <span>Tap a table to open its order</span>
        </div>
      )}
    </div>
  );
}
