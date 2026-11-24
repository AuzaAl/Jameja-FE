"use client";

import { Utensils, BadgeCheck, PackageX, TrendingUp } from "lucide-react";
import { StatKpiCard } from "@/components/shared/stat-kpi-card";
import type { MenuKpiSummary } from "../types";

interface MenuKpiCardsProps {
  summary: MenuKpiSummary;
  onFilterChange?: (filterType: "all" | "active" | "sold_out") => void;
}

export function MenuKpiCards({ summary, onFilterChange }: MenuKpiCardsProps) {
  return (
    <div className="grid shrink-0 grid-cols-1 gap-3.5 select-none sm:grid-cols-2 lg:grid-cols-4">
      <button
        type="button"
        onClick={() => onFilterChange?.("all")}
        className="text-left transition-transform active:scale-[0.99]"
      >
        <StatKpiCard
          label="Total Menu"
          value={summary.totalMenu}
          delta={`+${summary.totalChangePercent}%`}
          deltaTone="positive"
          hint="vs bln lalu · View Details ↗"
          icon={<Utensils className="h-4 w-4" />}
          className="h-full rounded-[16px] shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
        />
      </button>

      <button
        type="button"
        onClick={() => onFilterChange?.("active")}
        className="text-left transition-transform active:scale-[0.99]"
      >
        <StatKpiCard
          label="Menu Aktif"
          value={summary.activeMenu}
          delta={`+${summary.activeChangePercent}%`}
          deltaTone="positive"
          hint="Siap Dipesan · View Details ↗"
          icon={<BadgeCheck className="h-4 w-4" />}
          className="h-full rounded-[16px] shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
        />
      </button>

      <button
        type="button"
        onClick={() => onFilterChange?.("sold_out")}
        className="text-left transition-transform active:scale-[0.99]"
      >
        <StatKpiCard
          label="Menu Sold Out"
          value={summary.soldOutMenu}
          delta={`${summary.soldOutChangePercent}%`}
          deltaTone="negative"
          hint="vs mggu lalu · View Details ↗"
          icon={<PackageX className="h-4 w-4" />}
          className="h-full rounded-[16px] shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
        />
      </button>

      <StatKpiCard
        label="Rata-rata Margin"
        value={`${summary.averageMarginPercent}%`}
        delta={`+${summary.marginChangePercent}%`}
        deltaTone="positive"
        hint="Target 60%"
        icon={<TrendingUp className="h-4 w-4" />}
        className="h-full rounded-[16px] shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
      />
    </div>
  );
}
