"use client";

import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

export type SharedTableStatus =
  "AVAILABLE" | "OCCUPIED" | "DIRTY" | "RESERVED" | "BILLED" | "CALLING" | "BLOCKED" | "SELECTED";

interface TableTheme {
  bodyFill: string;
  chairFill: string;
  specularColor: string;
  numberColor: string;
  metaColor: string;
  pillFill?: string;
  pillText?: string;
  defaultPill?: string;
}

const TABLE_THEME_MAP: Record<SharedTableStatus, TableTheme> = {
  SELECTED: {
    bodyFill: "#EFF6FF",
    chairFill: "#BFDBFE",
    specularColor: "#2563EB",
    numberColor: "#1E3A8A",
    metaColor: "#1D4ED8",
    pillFill: "#DBEAFE",
    pillText: "#1E40AF",
    defaultPill: "Selected",
  },
  OCCUPIED: {
    bodyFill: "#FEF3C7",
    chairFill: "#FDE68A",
    specularColor: "#F59E0B",
    numberColor: "#78350F",
    metaColor: "#92400E",
    pillFill: "#FDE68A",
    pillText: "#78350F",
    defaultPill: "In use",
  },
  DIRTY: {
    bodyFill: "#EFEBE9",
    chairFill: "#D7CCC8",
    specularColor: "#A1887F",
    numberColor: "#3E2723",
    metaColor: "#4E342E",
    pillFill: "#D7CCC8",
    pillText: "#3E2723",
    defaultPill: "Dirty",
  },
  RESERVED: {
    bodyFill: "#F3E8FF",
    chairFill: "#E9D5FF",
    specularColor: "#A855F7",
    numberColor: "#5B21B6",
    metaColor: "#6B21A8",
    pillFill: "#E9D5FF",
    pillText: "#5B21B6",
    defaultPill: "Reserved",
  },
  BILLED: {
    bodyFill: "#FFEDD5",
    chairFill: "#FED7AA",
    specularColor: "#F97316",
    numberColor: "#9A3412",
    metaColor: "#7C2D12",
    pillFill: "#FED7AA",
    pillText: "#7C2D12",
    defaultPill: "Billed",
  },
  CALLING: {
    bodyFill: "#FFE4E6",
    chairFill: "#FECDD3",
    specularColor: "#F43F5E",
    numberColor: "#9F1239",
    metaColor: "#881337",
    pillFill: "#FECDD3",
    pillText: "#881337",
    defaultPill: "Calling",
  },
  BLOCKED: {
    bodyFill: "#E4E4E7",
    chairFill: "#D4D4D8",
    specularColor: "#71717A",
    numberColor: "#18181B",
    metaColor: "#3F3F46",
    pillFill: "#D4D4D8",
    pillText: "#18181B",
    defaultPill: "Blocked",
  },
  AVAILABLE: {
    bodyFill: "#F1F5F9",
    chairFill: "#E2E8F0",
    specularColor: "#94A3B8",
    numberColor: "#0F172A",
    metaColor: "#475569",
  },
};

export interface TableVisualNodeProps {
  tableNumber: string;
  capacity: number;
  status: SharedTableStatus;
  statusTag?: string;
  isSelected?: boolean;
  isUrgentCalling?: boolean;
  isHighlighted?: boolean;
  isDimmed?: boolean;
  onClick?: () => void;
  className?: string;
}

export function TableVisualNode({
  tableNumber,
  capacity,
  status,
  statusTag,
  isSelected = false,
  isUrgentCalling = false,
  isHighlighted = false,
  isDimmed = false,
  onClick,
  className,
}: TableVisualNodeProps) {
  const effectiveStatus: SharedTableStatus = isSelected ? "SELECTED" : status;
  const theme = TABLE_THEME_MAP[effectiveStatus];
  const pillLabel = isSelected ? "Selected" : (statusTag ?? theme.defaultPill ?? null);
  const isTwoSeats = capacity <= 2;

  const chairStyle: CSSProperties = {
    backgroundColor: theme.chairFill,
    "--specular-color": theme.specularColor,
  } as CSSProperties;

  const bodyStyle: CSSProperties = {
    backgroundColor: theme.bodyFill,
    "--specular-color": theme.specularColor,
  } as CSSProperties;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Table ${tableNumber}, ${capacity} seats, ${pillLabel ?? "Available"}`}
      className={cn(
        "group relative flex h-[86px] w-[86px] cursor-pointer items-center justify-center transition-all duration-200 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/50",
        isDimmed ? "opacity-35" : "opacity-100",
        className,
      )}
    >
      {/* Top Chair */}
      <span
        style={chairStyle}
        className="border-specular-status pointer-events-none absolute top-0 left-1/2 h-[4px] w-[26px] -translate-x-1/2 rounded-[3px]"
      />

      {/* Bottom Chair */}
      <span
        style={chairStyle}
        className="border-specular-status pointer-events-none absolute bottom-0 left-1/2 h-[4px] w-[26px] -translate-x-1/2 rounded-[3px]"
      />

      {/* Left & Right Chairs (4+ seats) */}
      {!isTwoSeats && (
        <>
          <span
            style={chairStyle}
            className="border-specular-status pointer-events-none absolute top-1/2 left-0 h-[26px] w-[4px] -translate-y-1/2 rounded-[3px]"
          />
          <span
            style={chairStyle}
            className="border-specular-status pointer-events-none absolute top-1/2 right-0 h-[26px] w-[4px] -translate-y-1/2 rounded-[3px]"
          />
        </>
      )}

      {/* Squircle Table Body */}
      <div
        style={bodyStyle}
        className={cn(
          "relative z-10 flex h-[74px] w-[74px] flex-col items-center justify-center gap-[2px] rounded-[12px] p-1 transition-all duration-200",
          "group-hover:-translate-y-[1px] group-hover:shadow-sm",
          isUrgentCalling ? "border-urgent-solid" : "border-specular-status",
          isHighlighted && !isSelected && "ring-2 ring-[#2563EB]/60 ring-offset-1",
        )}
      >
        <span
          style={{ color: theme.numberColor }}
          className="text-[13.5px] leading-tight font-semibold tracking-tight tabular-nums"
        >
          {tableNumber}
        </span>

        <span
          style={{ color: theme.metaColor }}
          className="text-[11px] leading-none font-normal tabular-nums"
        >
          {capacity} seats
        </span>

        {pillLabel && theme.pillFill && theme.pillText && (
          <span
            style={{ backgroundColor: theme.pillFill, color: theme.pillText }}
            className="mt-[1px] inline-flex h-[16px] items-center justify-center rounded-full px-1.5 text-[10px] leading-none font-semibold"
          >
            {pillLabel}
          </span>
        )}
      </div>
    </button>
  );
}
