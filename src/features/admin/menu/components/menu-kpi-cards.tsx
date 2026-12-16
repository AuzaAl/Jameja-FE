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
          hint="Seluruh item katalog aktif & habis"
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
          hint="Tersedia di POS & QR Self-Order"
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
          hint="Stok kosong sementara"
          icon={<PackageX className="h-4 w-4" />}
          className="h-full rounded-[16px] shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
        />
      </button>

      <StatKpiCard
        label="Rata-rata Margin"
        value={summary.averageMarginPercent > 0 ? `${summary.averageMarginPercent}%` : "—"}
        hint="Dihitung otomatis dari HPP & harga jual"
        icon={<TrendingUp className="h-4 w-4" />}
        className="h-full rounded-[16px] shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
      />
    </div>
  );
}
