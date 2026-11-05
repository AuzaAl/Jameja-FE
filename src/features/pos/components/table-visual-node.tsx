"use client";

import { Users, Receipt, Bell } from "lucide-react";
import type { FloorTable, TableStatus } from "../types";
import { cn } from "@/lib/utils";

interface TableVisualNodeProps {
  table: FloorTable;
  isSelected: boolean;
  isHighlighted?: boolean;
  isDimmed?: boolean;
  onSelect: (table: FloorTable) => void;
}

export function TableVisualNode({
  table,
  isSelected,
  isHighlighted = false,
  isDimmed = false,
  onSelect,
}: TableVisualNodeProps) {
  const currentStatus: TableStatus = isSelected ? "SELECTED" : table.status;

  // Visual tones by status
  const STATUS_STYLES: Record<TableStatus, { body: string; chair: string; meta: string }> = {
    AVAILABLE: {
      body: "bg-[#F8FAFC] border-[#94A3B8] text-[#0F172A] dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100",
      chair: "bg-[#E2E8F0] border-[#94A3B8] dark:bg-slate-800 dark:border-slate-700",
      meta: "text-[#64748B]",
    },
    OCCUPIED: {
      body: "bg-[#FEF3C7] border-[#D97706] text-[#78350F] dark:bg-amber-950/80 dark:border-amber-600 dark:text-amber-200",
      chair: "bg-[#FDE68A] border-[#D97706] dark:bg-amber-900 dark:border-amber-700",
      meta: "text-[#B45309]",
    },
    BILLED: {
      body: "bg-[#FFE4E6] border-[#E11D48] text-[#881337] dark:bg-rose-950/80 dark:border-rose-600 dark:text-rose-200 animate-pulse",
      chair: "bg-[#FECDD3] border-[#E11D48] dark:bg-rose-900 dark:border-rose-700",
      meta: "text-[#BE123C]",
    },
    CALLING: {
      body: "bg-[#FEF08A] border-[#CA8A04] text-[#713F12] dark:bg-yellow-950/80 dark:border-yellow-600 dark:text-yellow-200 ring-2 ring-yellow-400/80",
      chair: "bg-[#FDE047] border-[#CA8A04] dark:bg-yellow-900 dark:border-yellow-700",
      meta: "text-[#A16207]",
    },
    RESERVED: {
      body: "bg-[#EDE9FE] border-[#7C3AED] text-[#4C1D95] dark:bg-purple-950/80 dark:border-purple-600 dark:text-purple-200",
      chair: "bg-[#DDD6FE] border-[#7C3AED] dark:bg-purple-900 dark:border-purple-700",
      meta: "text-[#6D28D9]",
    },
    DIRTY: {
      body: "bg-[#F1F5F9] border-[#64748B] text-[#334155] dark:bg-slate-900/60 dark:border-slate-600 dark:text-slate-300",
      chair: "bg-[#CBD5E1] border-[#64748B] dark:bg-slate-800 dark:border-slate-700",
      meta: "text-[#64748B]",
    },
    BLOCKED: {
      body: "bg-[#E2E8F0] border-[#94A3B8] text-[#64748B] opacity-60 dark:bg-zinc-800 dark:border-zinc-700",
      chair: "bg-[#CBD5E1] border-[#94A3B8] dark:bg-zinc-700 dark:border-zinc-600",
      meta: "text-[#94A3B8]",
    },
    SELECTED: {
      body: "bg-[#075A14] border-[#075A14] text-white shadow-md ring-3 ring-[#075A14]/30",
      chair: "bg-[#075A14] border-[#075A14]",
      meta: "text-emerald-100",
    },
  };

  const style = STATUS_STYLES[currentStatus];

  return (
    <div
      onClick={() => onSelect(table)}
      className={cn(
        "group relative flex size-24 cursor-pointer items-center justify-center transition-all duration-200 select-none",
        isDimmed && "opacity-25 grayscale-[30%]",
        isHighlighted && "scale-105 rounded-2xl ring-4 ring-[#075A14] ring-offset-2",
      )}
      style={{
        transform: isSelected ? "scale(1.04)" : undefined,
      }}
    >
      {/* Top Chair */}
      <span
        className={cn(
          "absolute -top-1.5 h-1.5 w-7 rounded-[3px] border transition-colors",
          style.chair,
        )}
      />

      {/* Bottom Chair */}
      <span
        className={cn(
          "absolute -bottom-1.5 h-1.5 w-7 rounded-[3px] border transition-colors",
          style.chair,
        )}
      />

      {/* Left Chair */}
      <span
        className={cn(
          "absolute -left-1.5 h-7 w-1.5 rounded-[3px] border transition-colors",
          style.chair,
        )}
      />

      {/* Right Chair */}
      <span
        className={cn(
          "absolute -right-1.5 h-7 w-1.5 rounded-[3px] border transition-colors",
          style.chair,
        )}
      />

      {/* Table Body (76x76px equivalent) */}
      <div
        className={cn(
          "flex size-19 flex-col items-center justify-center rounded-[10px] border shadow-xs transition-all duration-150",
          "group-hover:shadow-md",
          style.body,
        )}
      >
        {/* Table Number */}
        <span className="text-base font-bold tracking-tight">{table.number}</span>

        {/* Capacity & Meta */}
        <div className={cn("mt-0.5 flex items-center gap-1 text-[10px] font-medium", style.meta)}>
          <Users className="size-2.5" />
          <span>{table.capacity} seats</span>
        </div>

        {/* Status Alert Badges if calling or bill */}
        {table.status === "CALLING" && (
          <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-amber-500 text-[9px] text-white shadow-xs">
            <Bell className="size-2.5" />
          </span>
        )}
        {table.status === "BILLED" && (
          <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-rose-600 text-[9px] text-white shadow-xs">
            <Receipt className="size-2.5" />
          </span>
        )}
      </div>
    </div>
  );
}
