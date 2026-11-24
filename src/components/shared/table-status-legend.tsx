"use client";

import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TableStatusLegendItem {
  label: string;
  swatchBg: string;
  specularColor: string;
  labelColor: string;
  urgent?: boolean;
}

export const CORE_TABLE_LEGEND_ITEMS: TableStatusLegendItem[] = [
  {
    label: "Available",
    swatchBg: "#F1F5F9",
    specularColor: "#94A3B8",
    labelColor: "#0F172A",
  },
  {
    label: "Occupied",
    swatchBg: "#FEF3C7",
    specularColor: "#F59E0B",
    labelColor: "#78350F",
  },
  {
    label: "Reserved",
    swatchBg: "#EDE9FE",
    specularColor: "#8B5CF6",
    labelColor: "#4C1D95",
  },
  {
    label: "Selected",
    swatchBg: "#DBEAFE",
    specularColor: "#2563EB",
    labelColor: "#1E3A8A",
  },
];

export const FULL_TABLE_LEGEND_ITEMS: TableStatusLegendItem[] = [
  ...CORE_TABLE_LEGEND_ITEMS,
  {
    label: "Billed",
    swatchBg: "#FFEDD5",
    specularColor: "#F97316",
    labelColor: "#9A3412",
  },
  {
    label: "Calling",
    swatchBg: "#FFE4E6",
    specularColor: "#F43F5E",
    labelColor: "#9F1239",
    urgent: true,
  },
  {
    label: "Dirty",
    swatchBg: "#EFEBE9",
    specularColor: "#A1887F",
    labelColor: "#3E2723",
  },
];

export interface TableStatusLegendProps {
  items?: TableStatusLegendItem[];
  variant?: "compact" | "full";
  hint?: ReactNode;
  className?: string;
}

export function TableStatusLegend({
  items,
  variant = "compact",
  hint,
  className,
}: TableStatusLegendProps) {
  const legendItems =
    items ?? (variant === "full" ? FULL_TABLE_LEGEND_ITEMS : CORE_TABLE_LEGEND_ITEMS);

  return (
    <div
      className={cn(
        "flex min-h-[36px] flex-wrap items-center justify-between gap-2 text-xs select-none",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-4">
        {legendItems.map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            <span
              style={
                {
                  backgroundColor: item.swatchBg,
                  "--specular-color": item.specularColor,
                } as CSSProperties
              }
              className={cn(
                "size-[11px] rounded-[3px]",
                item.urgent ? "border-urgent-solid" : "border-specular-status",
              )}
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

      {hint && <div className="flex items-center gap-1.5">{hint}</div>}
    </div>
  );
}
