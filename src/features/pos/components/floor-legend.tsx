"use client";

import { MousePointerClick, Sparkles } from "lucide-react";
import { TableStatusLegend } from "@/components/shared/table-status-legend";

interface FloorLegendProps {
  selectedTableNumber?: string | null;
}

export function FloorLegend({ selectedTableNumber }: FloorLegendProps) {
  return (
    <TableStatusLegend
      variant="compact"
      className="h-[36px] shrink-0 px-[23px] py-1.5"
      hint={
        selectedTableNumber ? (
          <div className="flex items-center gap-[5px] text-xs font-medium text-[#2563EB]">
            <Sparkles className="size-[12px] text-[#2563EB]" />
            <span>Table {selectedTableNumber} selected · Order detail</span>
          </div>
        ) : (
          <div className="flex items-center gap-[5px] text-xs font-normal text-[#64748B]">
            <MousePointerClick className="size-[12px] text-[#64748B]" />
            <span>Geser kanvas · Ctrl+Scroll zoom · Klik meja untuk buka order</span>
          </div>
        )
      }
    />
  );
}
