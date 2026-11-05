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

  // Determine section name
  const sectionLabel =
    activeFloor === "1st Floor"
      ? "1st Floor · Main dining"
      : activeFloor === "2nd Floor"
        ? "2nd Floor · Outdoor garden"
        : "Rooftop · VIP lounge";

  return (
    <div className="relative mx-5 mt-2 mb-5 flex flex-1 flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xs">
      {/* Top-left Section Tag */}
      <div className="absolute top-4 left-4 z-10">
        <span className="inline-flex items-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-[11px] font-medium text-[#64748B]">
          {sectionLabel}
        </span>
      </div>

      {/* Grid of Tables (6 columns, centered) */}
      <div className="my-auto flex flex-1 items-center justify-center overflow-auto py-8">
        <div className="grid grid-cols-6 justify-items-center gap-x-12 gap-y-9">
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
