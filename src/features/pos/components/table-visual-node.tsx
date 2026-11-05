"use client";

import { Users, Check } from "lucide-react";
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
  // Check special tags
  const isHold = table.statusTag === "Hold";

  function getStyle(tbl: FloorTable, status: TableStatus, selected: boolean) {
    if (selected) {
      if (status === "OCCUPIED") {
        return {
          body: "bg-gradient-to-b from-[#FFFBEB] to-[#FEF3C7] border-[2.5px] border-[#2563EB] text-[#78350F]",
          chair: "bg-[#FDE68A] border-[#D97706]",
          meta: "text-[#92400E]",
        };
      }
      if (status === "RESERVED") {
        return {
          body: "bg-gradient-to-b from-[#F5F3FF] to-[#EDE9FE] border-[2.5px] border-[#2563EB] text-[#4C1D95]",
          chair: "bg-[#DDD6FE] border-[#7C3AED]",
          meta: "text-[#6D28D9]",
        };
      }
      if (status === "BILLED") {
        return {
          body: "bg-gradient-to-b from-[#FFF7ED] to-[#FFEDD5] border-[2.5px] border-[#2563EB] text-[#7C2D12]",
          chair: "bg-[#FED7AA] border-[#EA580C]",
          meta: "text-[#C2410C]",
        };
      }
      if (status === "CALLING") {
        return {
          body: "bg-gradient-to-b from-[#FFF1F2] to-[#FFE4E6] border-[2.5px] border-[#2563EB] text-[#881337]",
          chair: "bg-[#FECDD3] border-[#E11D48]",
          meta: "text-[#BE123C]",
        };
      }
      // Available / Default selected
      return {
        body: "bg-gradient-to-b from-[#EFF6FF] to-[#DBEAFE] border-[2.5px] border-[#2563EB] text-[#1E40AF]",
        chair: "bg-[#BFDBFE] border-[#2563EB]",
        meta: "text-[#2563EB]",
      };
    }

    switch (status) {
      case "AVAILABLE":
        return {
          body: "bg-gradient-to-b from-[#F8FAFC] to-[#F1F5F9] border border-[#94A3B8] text-[#0F172A]",
          chair: "bg-[#E2E8F0] border-[#94A3B8]",
          meta: "text-[#64748B]",
        };
      case "OCCUPIED":
        return {
          body: "bg-gradient-to-b from-[#FFFBEB] to-[#FEF3C7] border border-[#F59E0B] text-[#78350F]",
          chair: "bg-[#FDE68A] border-[#D97706]",
          meta: "text-[#92400E]",
        };
      case "DIRTY":
        return {
          body: "bg-gradient-to-b from-[#FAFAF9] to-[#E7E5E4] border border-[#A8A29E] text-[#1C1917]",
          chair: "bg-[#D6D3D1] border-[#78716C]",
          meta: "text-[#78716C]",
        };
      case "RESERVED":
        if (isHold) {
          return {
            body: "bg-gradient-to-b from-[#EEF2FF] to-[#E0E7FF] border border-[#818CF8] text-[#312E81]",
            chair: "bg-[#C7D2FE] border-[#6366F1]",
            meta: "text-[#4F46E5]",
          };
        }
        return {
          body: "bg-gradient-to-b from-[#F5F3FF] to-[#EDE9FE] border border-[#8B5CF6] text-[#4C1D95]",
          chair: "bg-[#DDD6FE] border-[#7C3AED]",
          meta: "text-[#6D28D9]",
        };
      case "BILLED":
        return {
          body: "bg-gradient-to-b from-[#FFF7ED] to-[#FFEDD5] border border-[#FB923C] text-[#7C2D12]",
          chair: "bg-[#FED7AA] border-[#EA580C]",
          meta: "text-[#C2410C]",
        };
      case "CALLING":
        return {
          body: "bg-gradient-to-b from-[#FFF1F2] to-[#FFE4E6] border border-[#F43F5E] text-[#881337]",
          chair: "bg-[#FECDD3] border-[#E11D48]",
          meta: "text-[#BE123C]",
        };
      case "BLOCKED":
        return {
          body: "bg-gradient-to-b from-[#F1F5F9] to-[#E2E8F0] border border-[#94A3B8] text-[#0F172A]",
          chair: "bg-[#CBD5E1] border-[#94A3B8]",
          meta: "text-[#64748B]",
        };
      default:
        return {
          body: "bg-gradient-to-b from-[#F8FAFC] to-[#F1F5F9] border border-[#94A3B8] text-[#0F172A]",
          chair: "bg-[#E2E8F0] border-[#94A3B8]",
          meta: "text-[#64748B]",
        };
    }
  }

  function getTagColor(tag?: string, selected?: boolean) {
    if (!tag && selected) return "bg-[#2563EB]";
    if (!tag) return "";
    switch (tag.toLowerCase()) {
      case "in use":
        return "bg-[#D97706]";
      case "dirty":
        return "bg-[#44403C]";
      case "hold":
        return "bg-[#4338CA]";
      case "billed":
        return "bg-[#EA580C]";
      case "calling":
        return "bg-[#E11D48]";
      case "19:30":
        return "bg-[#7C3AED]";
      case "blocked":
        return "bg-[#0F172A]";
      default:
        return "bg-[#D97706]";
    }
  }

  const style = getStyle(table, table.status, isSelected);
  const tagColor = getTagColor(table.statusTag, isSelected);
  const is2Seats = table.capacity === 2;
  const is6Seats = table.capacity >= 6;

  return (
    <div
      onClick={() => onSelect(table)}
      className={cn(
        "group relative flex size-[86px] cursor-pointer items-center justify-center transition-all duration-200 select-none",
        isDimmed && "pointer-events-auto opacity-20 grayscale-[25%]",
        (isHighlighted || isSelected) && "z-20 scale-105",
      )}
    >
      {/* Status Pill Tag / Selected Checkmark (top-right of frame) */}
      {table.statusTag ? (
        <span
          className={cn(
            "absolute -top-1 -right-1 z-20 flex h-4 min-w-[38px] items-center justify-center rounded-full px-2 text-[9px] leading-none font-bold text-white shadow-xs",
            tagColor,
          )}
        >
          {table.statusTag}
        </span>
      ) : isSelected ? (
        <span className="ring-1.5 absolute -top-1 -right-1 z-20 flex size-4.5 items-center justify-center rounded-full bg-[#2563EB] text-white shadow-xs ring-white">
          <Check className="size-2.5 stroke-[3]" />
        </span>
      ) : null}

      {/* Top Chair(s) */}
      {is6Seats ? (
        <div className="absolute -top-0.5 left-1/2 z-0 flex -translate-x-1/2 gap-1.5">
          <span className={cn("h-[7px] w-[18px] rounded-[3px] border", style.chair)} />
          <span className={cn("h-[7px] w-[18px] rounded-[3px] border", style.chair)} />
        </div>
      ) : (
        <span
          className={cn(
            "absolute -top-0.5 left-1/2 z-0 h-[7px] w-[27px] -translate-x-1/2 rounded-[3px] border",
            style.chair,
          )}
        />
      )}

      {/* Bottom Chair(s) */}
      {is6Seats ? (
        <div className="absolute -bottom-0.5 left-1/2 z-0 flex -translate-x-1/2 gap-1.5">
          <span className={cn("h-[7px] w-[18px] rounded-[3px] border", style.chair)} />
          <span className={cn("h-[7px] w-[18px] rounded-[3px] border", style.chair)} />
        </div>
      ) : (
        <span
          className={cn(
            "absolute -bottom-0.5 left-1/2 z-0 h-[7px] w-[27px] -translate-x-1/2 rounded-[3px] border",
            style.chair,
          )}
        />
      )}

      {/* Left Chair (only for >= 4 seats) */}
      {!is2Seats && (
        <span
          className={cn(
            "absolute top-1/2 -left-0.5 z-0 h-[27px] w-[7px] -translate-y-1/2 rounded-[3px] border",
            style.chair,
          )}
        />
      )}

      {/* Right Chair (only for >= 4 seats) */}
      {!is2Seats && (
        <span
          className={cn(
            "absolute top-1/2 -right-0.5 z-0 h-[27px] w-[7px] -translate-y-1/2 rounded-[3px] border",
            style.chair,
          )}
        />
      )}

      {/* Table Body (76x76px inside 86x86 squircle) */}
      <div
        className={cn(
          "relative z-10 flex size-[76px] flex-col items-center justify-center rounded-[14px] shadow-xs transition-all duration-200",
          "group-hover:shadow-md",
          style.body,
          isSelected && "scale-102 shadow-[0_0_16px_rgba(37,99,235,0.35)] ring-4 ring-[#2563EB]/25",
          isHighlighted && !isSelected && "ring-3 ring-blue-500/60 ring-offset-1",
        )}
      >
        {/* Table Number */}
        <span className="text-[16px] leading-tight font-bold tracking-tight">{table.number}</span>

        {/* Table Meta */}
        <div
          className={cn(
            "mt-1 flex items-center justify-center gap-1 text-[10px] leading-none font-medium",
            style.meta,
          )}
        >
          {table.status === "BLOCKED" ? (
            <span>Blocked</span>
          ) : table.number === "T-1" ? (
            <>
              <Users className="size-2.5 shrink-0" />
              <span>{table.capacity}</span>
            </>
          ) : (
            <span>{table.capacity} seats</span>
          )}
        </div>
      </div>
    </div>
  );
}
