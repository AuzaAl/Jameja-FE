"use client";

import type { ReactNode } from "react";
import { ArrowUpDown, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface DisplayBoardSubheaderProps {
  title: string;
  countText: string;
  overdueCount?: number;
  filterTabs: string[];
  filterAriaLabel: string;
  selectedFilter: string;
  onSelectFilter: (tab: string) => void;
  sortLabel: string;
  sortPressed: boolean;
  onToggleSort: () => void;
  leadingControls?: ReactNode;
}

/**
 * Shared distance-readable KDS / BDS status & filter subheader (`1–3m` viewing scale).
 */
export function DisplayBoardSubheader({
  title,
  countText,
  overdueCount = 0,
  filterTabs,
  filterAriaLabel,
  selectedFilter,
  onSelectFilter,
  sortLabel,
  sortPressed,
  onToggleSort,
  leadingControls,
}: DisplayBoardSubheaderProps) {
  return (
    <div className="flex min-h-[76px] shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-6 py-3 select-none">
      {/* Left: Screen Title + Count Chip + Overdue Alert */}
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-[length:var(--fs-kds-title)] font-bold tracking-[-0.02em] text-foreground">
          {title}
        </h1>

        <div className="flex min-h-[30px] items-center rounded-full bg-muted px-3 text-[length:var(--fs-kds-meta)] font-semibold text-muted-foreground tabular-nums">
          {countText}
        </div>

        {overdueCount > 0 && (
          <div className="flex min-h-[30px] items-center rounded-full bg-[#FFE4E6] px-3 text-[length:var(--fs-kds-meta)] font-bold text-[#9F1239] tabular-nums dark:bg-rose-950/60 dark:text-rose-300">
            {overdueCount} overdue
          </div>
        )}
      </div>

      {/* Right: Optional Leading Controls + Sort Toggle + Filter Segmented Tabs */}
      <div className="flex flex-wrap items-center gap-3">
        {leadingControls}

        <button
          type="button"
          aria-pressed={sortPressed}
          onClick={onToggleSort}
          className="border-specular-neutral flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl bg-card px-4 text-[length:var(--fs-kds-meta)] font-semibold text-foreground shadow-2xs transition hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-safe:active:scale-95"
        >
          <ArrowUpDown className="size-4 text-muted-foreground" aria-hidden="true" />
          <span>{sortLabel}</span>
          <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
        </button>

        <div
          role="tablist"
          aria-label={filterAriaLabel}
          className="flex min-h-[44px] items-center gap-1 rounded-xl bg-muted p-1"
        >
          {filterTabs.map((tab) => {
            const isActive = selectedFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectFilter(tab)}
                className={cn(
                  "min-h-[36px] cursor-pointer rounded-lg px-3.5 text-[length:var(--fs-kds-meta)] font-semibold transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
