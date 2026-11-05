"use client";

import { TableVisualNode } from "./table-visual-node";
import type { FloorTable, FloorZone } from "../types";

interface FloorPlanCanvasProps {
  tables: FloorTable[];
  selectedTableId: string | null;
  highlightedTableId: string | null;
  searchActive: boolean;
  activeFloor: FloorZone;
  onSelectTable: (table: FloorTable) => void;
}

export function FloorPlanCanvas({
  tables,
  selectedTableId,
  highlightedTableId,
  searchActive,
  activeFloor,
  onSelectTable,
}: FloorPlanCanvasProps) {
  // Filter tables by active floor
  const floorTables = tables.filter((t) => t.zone === activeFloor);

  return (
    <div className="relative flex min-h-[520px] flex-1 flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#FAFAFA] p-4 sm:p-6 dark:border-border dark:bg-card/40">
      {/* Floor Zone Badge */}
      <div className="mb-6 flex items-center justify-between">
        <span className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#64748B] shadow-2xs dark:border-border dark:bg-card dark:text-muted-foreground">
          {activeFloor} · Main dining
        </span>
        <span className="text-[11px] text-muted-foreground">
          {floorTables.length} Meja Terdaftar
        </span>
      </div>

      {/* 2D Architectural Layout Grid */}
      <div className="flex flex-1 items-center justify-center p-4">
        {floorTables.length === 0 ? (
          <div className="text-center text-xs text-muted-foreground">
            Belum ada meja yang terdaftar untuk area {activeFloor}.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-12 gap-y-10 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-5">
            {floorTables.map((table) => {
              const isSelected = selectedTableId === table.id;
              const isHighlighted = highlightedTableId === table.id;
              const isDimmed = searchActive && !isHighlighted;

              return (
                <div key={table.id} className="flex items-center justify-center">
                  <TableVisualNode
                    table={table}
                    isSelected={isSelected}
                    isHighlighted={isHighlighted}
                    isDimmed={isDimmed}
                    onSelect={onSelectTable}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
