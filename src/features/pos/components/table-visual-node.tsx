"use client";

import type { CSSProperties } from "react";
import type { FloorTable, TableStatus } from "../types";
import { cn } from "@/lib/utils";
import { Users } from "lucide-react";

interface TableVisualNodeProps {
  table: FloorTable;
  isSelected: boolean;
  isHighlighted?: boolean;
  isDimmed?: boolean;
  onSelect: (table: FloorTable) => void;
}

interface NodeTheme {
  bodyFill: string;
  bodyStrokeTop: string;
  bodyStrokeBottom: string;
  chairFill: string;
  chairStrokeTop: string;
  chairStrokeBottom: string;
  numberColor: string;
  metaColor: string;
  pillFill?: string;
  pillText?: string;
  shadow?: string;
}

function getNodeTheme(table: FloorTable, isSelected: boolean): NodeTheme {
  if (isSelected) {
    return {
      bodyFill: "#EFF6FF",
      bodyStrokeTop: "#2563EB",
      bodyStrokeBottom: "rgba(37, 99, 235, 0.55)",
      chairFill: "#BFDBFE",
      chairStrokeTop: "rgba(37, 99, 235, 0.90)",
      chairStrokeBottom: "rgba(37, 99, 235, 0.35)",
      numberColor: "#1E3A8A",
      metaColor: "#1D4ED8",
      pillFill: "#DBEAFE",
      pillText: "#1E40AF",
      shadow: "0 3px 14px rgba(37, 99, 235, 0.28)",
    };
  }

  const status: TableStatus = table.status;
  switch (status) {
    case "OCCUPIED": {
      const hasWarmGlow = Boolean(table.hasBillRequest);
      return {
        bodyFill: "#FEF3C7",
        bodyStrokeTop: "#F59E0B",
        bodyStrokeBottom: hasWarmGlow ? "rgba(245, 158, 11, 0.40)" : "rgba(245, 158, 11, 0.15)",
        chairFill: "#FDE68A",
        chairStrokeTop: "rgba(245, 158, 11, 0.70)",
        chairStrokeBottom: "rgba(245, 158, 11, 0.10)",
        numberColor: "#78350F",
        metaColor: "#92400E",
        pillFill: "#FDE68A",
        pillText: "#78350F",
        shadow: hasWarmGlow
          ? "0 4px 14px rgba(245, 158, 11, 0.33), 0 0 12px 1px rgba(245, 158, 11, 0.22)"
          : undefined,
      };
    }
    case "DIRTY":
      return {
        bodyFill: "#EFEBE9",
        bodyStrokeTop: "#A1887F",
        bodyStrokeBottom: "rgba(161, 136, 127, 0.15)",
        chairFill: "#D7CCC8",
        chairStrokeTop: "rgba(161, 136, 127, 0.70)",
        chairStrokeBottom: "rgba(161, 136, 127, 0.10)",
        numberColor: "#3E2723",
        metaColor: "#4E342E",
        pillFill: "#D7CCC8",
        pillText: "#3E2723",
      };
    case "RESERVED":
      return {
        bodyFill: "#F3E8FF",
        bodyStrokeTop: "#A855F7",
        bodyStrokeBottom: "rgba(168, 85, 247, 0.15)",
        chairFill: "#E9D5FF",
        chairStrokeTop: "rgba(168, 85, 247, 0.70)",
        chairStrokeBottom: "rgba(168, 85, 247, 0.10)",
        numberColor: "#5B21B6",
        metaColor: "#6B21A8",
        pillFill: "#E9D5FF",
        pillText: "#5B21B6",
      };
    case "BILLED":
      return {
        bodyFill: "#FFEDD5",
        bodyStrokeTop: "#F97316",
        bodyStrokeBottom: "rgba(249, 115, 22, 0.15)",
        chairFill: "#FED7AA",
        chairStrokeTop: "rgba(249, 115, 22, 0.70)",
        chairStrokeBottom: "rgba(249, 115, 22, 0.10)",
        numberColor: "#9A3412",
        metaColor: "#7C2D12",
        pillFill: "#FED7AA",
        pillText: "#7C2D12",
      };
    case "CALLING":
      return {
        bodyFill: "#FFE4E6",
        bodyStrokeTop: "#F43F5E",
        bodyStrokeBottom: "rgba(244, 63, 94, 0.15)",
        chairFill: "#FECDD3",
        chairStrokeTop: "rgba(244, 63, 94, 0.70)",
        chairStrokeBottom: "rgba(244, 63, 94, 0.10)",
        numberColor: "#9F1239",
        metaColor: "#881337",
        pillFill: "#FECDD3",
        pillText: "#881337",
      };
    case "BLOCKED":
      return {
        bodyFill: "#E4E4E7",
        bodyStrokeTop: "#71717A",
        bodyStrokeBottom: "rgba(113, 113, 122, 0.15)",
        chairFill: "#D4D4D8",
        chairStrokeTop: "rgba(113, 113, 122, 0.70)",
        chairStrokeBottom: "rgba(113, 113, 122, 0.10)",
        numberColor: "#18181B",
        metaColor: "#3F3F46",
        pillFill: "#D4D4D8",
        pillText: "#18181B",
      };
    case "AVAILABLE":
    default:
      return {
        bodyFill: "#F1F5F9",
        bodyStrokeTop: "#94A3B8",
        bodyStrokeBottom: "rgba(148, 163, 184, 0.15)",
        chairFill: "#E2E8F0",
        chairStrokeTop: "rgba(148, 163, 184, 0.70)",
        chairStrokeBottom: "rgba(148, 163, 184, 0.10)",
        numberColor: "#0F172A",
        metaColor: "#475569",
      };
  }
}

function resolvePillLabel(table: FloorTable, isSelected: boolean): string | null {
  if (isSelected) return "Selected";
  if (table.statusTag) return table.statusTag;
  switch (table.status) {
    case "OCCUPIED":
      return "In use";
    case "DIRTY":
      return "Dirty";
    case "RESERVED":
      return "Reserved";
    case "BILLED":
      return "Billed";
    case "CALLING":
      return "Calling";
    case "BLOCKED":
      return "Blocked";
    default:
      return null;
  }
}

export function TableVisualNode({
  table,
  isSelected,
  isHighlighted = false,
  isDimmed = false,
  onSelect,
}: TableVisualNodeProps) {
  const theme = getNodeTheme(table, isSelected);
  const pillLabel = resolvePillLabel(table, isSelected);
  const is2Seats = table.capacity <= 2;
  const is6Seats = table.capacity >= 6;

  const chairStyle: CSSProperties = {
    background: `linear-gradient(${theme.chairFill}, ${theme.chairFill}) padding-box, linear-gradient(180deg, ${theme.chairStrokeTop} 0%, ${theme.chairStrokeBottom} 100%) border-box`,
    border: "1px solid transparent",
  };

  const bodyStyle: CSSProperties = {
    background: `linear-gradient(${theme.bodyFill}, ${theme.bodyFill}) padding-box, linear-gradient(180deg, ${theme.bodyStrokeTop} 0%, ${theme.bodyStrokeBottom} 100%) border-box`,
    border: isSelected ? "1.5px solid transparent" : "1px solid transparent",
    boxShadow: theme.shadow,
  };

  return (
    <button
      type="button"
      onClick={() => onSelect(table)}
      className={cn(
        "group relative flex h-[88px] w-[98px] shrink-0 cursor-pointer items-center justify-center transition-all duration-200 select-none focus:outline-none",
        isDimmed && "opacity-25 grayscale-[25%]",
        (isHighlighted || isSelected) && "z-20",
      )}
    >
      {/* Top Chair(s) */}
      {is6Seats ? (
        <>
          <span
            style={chairStyle}
            className="pointer-events-none absolute top-0 left-[18px] h-[5px] w-[24px] rounded-[3px]"
          />
          <span
            style={chairStyle}
            className="pointer-events-none absolute top-0 left-[56px] h-[5px] w-[24px] rounded-[3px]"
          />
        </>
      ) : (
        <span
          style={chairStyle}
          className="pointer-events-none absolute top-0 left-[34px] h-[5px] w-[30px] rounded-[3px]"
        />
      )}

      {/* Bottom Chair(s) */}
      {is6Seats ? (
        <>
          <span
            style={chairStyle}
            className="pointer-events-none absolute bottom-0 left-[18px] h-[5px] w-[24px] rounded-[3px]"
          />
          <span
            style={chairStyle}
            className="pointer-events-none absolute bottom-0 left-[56px] h-[5px] w-[24px] rounded-[3px]"
          />
        </>
      ) : (
        <span
          style={chairStyle}
          className="pointer-events-none absolute bottom-0 left-[34px] h-[5px] w-[30px] rounded-[3px]"
        />
      )}

      {/* Left Chair (for >= 4 seats) */}
      {!is2Seats && (
        <span
          style={chairStyle}
          className="pointer-events-none absolute top-[30px] left-0 h-[28px] w-[5px] rounded-[3px]"
        />
      )}

      {/* Right Chair (for >= 4 seats) */}
      {!is2Seats && (
        <span
          style={chairStyle}
          className="pointer-events-none absolute top-[30px] right-0 h-[28px] w-[5px] rounded-[3px]"
        />
      )}

      {/* Table Body (84x74px centered inside 98x88px) */}
      <div
        style={bodyStyle}
        className={cn(
          "relative z-10 flex h-[74px] w-[84px] flex-col items-center justify-center gap-[3px] rounded-[12px] p-[4px] transition-all duration-200",
          "group-hover:-translate-y-[1px] group-hover:shadow-sm",
          isHighlighted && !isSelected && "ring-2 ring-[#2563EB]/60 ring-offset-1",
        )}
      >
        <span
          style={{ color: theme.numberColor }}
          className="text-[14px] leading-tight font-semibold tracking-tight"
        >
          {table.number}
        </span>

        <span
          style={{ color: theme.metaColor }}
          className="flex items-center gap-[2px] text-[11.5px] leading-none font-normal"
        >
          <Users className="size-[14px]" />
          {table.capacity}
        </span>

        {pillLabel && theme.pillFill && theme.pillText && (
          <span
            style={{ backgroundColor: theme.pillFill, color: theme.pillText }}
            className="mt-[1px] inline-flex h-[18px] items-center justify-center rounded-full px-[6px] text-[11px] leading-none font-semibold"
          >
            {pillLabel}
          </span>
        )}
      </div>
    </button>
  );
}
