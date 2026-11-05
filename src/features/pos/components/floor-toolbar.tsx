"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchIcon } from "@/components/icons/animated";
import type { FloorZone } from "../types";

interface FloorToolbarProps {
  activeFloor: FloorZone;
  onSelectFloor: (floor: FloorZone) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onAddTable: () => void;
}

export function FloorToolbar({
  activeFloor,
  onSelectFloor,
  searchQuery,
  onSearchChange,
  onAddTable,
}: FloorToolbarProps) {
  const FLOORS: FloorZone[] = ["1st Floor", "2nd Floor", "Rooftop"];

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
      {/* Floor Segmented Controller */}
      <div className="flex items-center rounded-xl bg-[#F4F4F5] p-1 shadow-inner dark:bg-muted/70">
        {FLOORS.map((floor) => {
          const isActive = activeFloor === floor;
          return (
            <button
              key={floor}
              type="button"
              onClick={() => onSelectFloor(floor)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 ${
                isActive
                  ? "bg-white text-[#09090B] shadow-xs dark:bg-card dark:text-foreground"
                  : "text-[#71717A] hover:text-foreground dark:text-muted-foreground"
              }`}
            >
              {floor}
            </button>
          );
        })}
      </div>

      {/* Right Controls: Find Table Search & Add Table CTA */}
      <div className="flex items-center gap-2.5">
        {/* Search Bar */}
        <div className="relative w-48 sm:w-56">
          <div className="pointer-events-none absolute inset-y-0 left-2.5 flex items-center">
            <SearchIcon size={13} className="text-[#64748B]" />
          </div>
          <Input
            type="search"
            placeholder="Find a table"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="h-8.5 rounded-xl border-[#E2E8F0] bg-white pl-8 text-xs placeholder:text-[#64748B] focus-visible:ring-1 focus-visible:ring-[#075A14] dark:border-border dark:bg-card"
          />
        </div>

        {/* Add Table Button */}
        <Button
          type="button"
          size="sm"
          onClick={onAddTable}
          className="h-8.5 gap-1.5 rounded-xl bg-[#075A14] px-3.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#075A14]/90"
        >
          <Plus className="size-3.5" />
          <span>Add table</span>
        </Button>
      </div>
    </div>
  );
}
