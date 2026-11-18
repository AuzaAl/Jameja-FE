"use client";

import type { FloorTable, FloorZone } from "../types";
import { TableVisualNode } from "./table-visual-node";

interface FloorPlanCanvasProps {
  activeFloor: FloorZone;
  tables: FloorTable[];
  selectedTableId: string | null;
  onSelectTable: (table: FloorTable) => void;
  searchQuery: string;
}

export function FloorPlanCanvas({
  activeFloor,
  tables,
  selectedTableId,
  onSelectTable,
  searchQuery,
}: FloorPlanCanvasProps) {
  const currentFloorTables = tables.filter((t) => t.zone === activeFloor);

  const sectionLabel =
    activeFloor === "1st Floor"
      ? "1st Floor · Main dining"
      : activeFloor === "2nd Floor"
        ? "2nd Floor · Outdoor garden"
        : "Rooftop · VIP lounge";

  return (
    <div className="relative mx-[23px] mt-1 mb-[20px] flex flex-1 flex-col overflow-hidden rounded-[16px] border border-[#E2E8F0] bg-[#FAFAFA] p-5 dark:border-zinc-800 dark:bg-zinc-900/40">
      {/* Top-left Section Tag (139x22px, r=8px, white pill) */}
      <div className="absolute top-[16px] left-[16px] z-10">
        <span className="inline-flex h-[22px] items-center rounded-[8px] border border-[#E2E8F0] bg-white px-[9px] text-[11px] font-medium text-[#64748B] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
          {sectionLabel}
        </span>
      </div>

      {/* Grid of Tables (6 columns, 43px col gap, 28px row gap — matching Figcraft Tables Container 803x320) */}
      <div className="flex flex-1 items-start justify-center overflow-auto pt-[64px] pb-10">
        <div className="grid grid-cols-6 justify-items-center gap-x-[43px] gap-y-[28px]">
          {currentFloorTables.map((table) => {
            const isSelected = selectedTableId === table.id;
            const isMatch =
              searchQuery.trim().length > 0 &&
              table.number.toLowerCase().includes(searchQuery.toLowerCase());
            const isDimmed = searchQuery.trim().length > 0 && !isMatch;

            return (
              <TableVisualNode
                key={table.id}
                table={table}
                isSelected={isSelected}
                isHighlighted={isMatch}
                isDimmed={isDimmed}
                onSelect={onSelectTable}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
