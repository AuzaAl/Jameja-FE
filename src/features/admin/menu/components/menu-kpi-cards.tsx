"use client";

import { Utensils, BadgeCheck, PackageX, TrendingUp } from "lucide-react";
import type { MenuKpiSummary } from "../types";

interface MenuKpiCardsProps {
  summary: MenuKpiSummary;
  onFilterChange?: (filterType: "all" | "active" | "sold_out") => void;
}

export function MenuKpiCards({ summary, onFilterChange }: MenuKpiCardsProps) {
  return (
    <div className="grid shrink-0 grid-cols-1 gap-3.5 select-none sm:grid-cols-2 lg:grid-cols-4">
      {/* Card 1: Total Menu */}
      <div className="flex h-[140px] flex-col justify-between rounded-[16px] border border-[#EEF0F3] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-all hover:border-zinc-300">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium text-[#64748B]">Total Menu</span>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F9] text-[#09090B]">
            <Utensils className="h-4 w-4" />
          </div>
        </div>
        <div className="text-[28px] font-semibold tracking-tight text-[#09090B]">
          {summary.totalMenu}
        </div>
        <div className="flex items-center justify-between text-[10px]">
          <div className="flex items-center gap-1">
            <span className="font-semibold text-[#10B981]">▲ +{summary.totalChangePercent}%</span>
            <span className="font-normal text-[#64748B]">vs bln lalu</span>
          </div>
          <button
            type="button"
            onClick={() => onFilterChange?.("all")}
            className="font-medium text-[#64748B] transition-colors hover:text-[#09090B]"
          >
            View Details ↗
          </button>
        </div>
      </div>

      {/* Card 2: Menu Aktif */}
      <div className="flex h-[140px] flex-col justify-between rounded-[16px] border border-[#EEF0F3] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-all hover:border-zinc-300">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium text-[#64748B]">Menu Aktif</span>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F9] text-[#09090B]">
            <BadgeCheck className="h-4 w-4" />
          </div>
        </div>
        <div className="text-[28px] font-semibold tracking-tight text-[#09090B]">
          {summary.activeMenu}
        </div>
        <div className="flex items-center justify-between text-[10px]">
          <div className="flex items-center gap-1">
            <span className="font-semibold text-[#10B981]">▲ +{summary.activeChangePercent}%</span>
            <span className="font-normal text-[#64748B]">Siap Dipesan</span>
          </div>
          <button
            type="button"
            onClick={() => onFilterChange?.("active")}
            className="font-medium text-[#64748B] transition-colors hover:text-[#09090B]"
          >
            View Details ↗
          </button>
        </div>
      </div>

      {/* Card 3: Menu Sold Out */}
      <div className="flex h-[140px] flex-col justify-between rounded-[16px] border border-[#EEF0F3] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-all hover:border-zinc-300">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium text-[#64748B]">Menu Sold Out</span>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F9] text-[#09090B]">
            <PackageX className="h-4 w-4" />
          </div>
        </div>
        <div className="text-[28px] font-semibold tracking-tight text-[#09090B]">
          {summary.soldOutMenu}
        </div>
        <div className="flex items-center justify-between text-[10px]">
          <div className="flex items-center gap-1">
            <span className="font-semibold text-[#EF4444]">▼ {summary.soldOutChangePercent}%</span>
            <span className="font-normal text-[#64748B]">vs mggu lalu</span>
          </div>
          <button
            type="button"
            onClick={() => onFilterChange?.("sold_out")}
            className="font-medium text-[#64748B] transition-colors hover:text-[#09090B]"
          >
            View Details ↗
          </button>
        </div>
      </div>

      {/* Card 4: Rata-rata Margin */}
      <div className="flex h-[140px] flex-col justify-between rounded-[16px] border border-[#EEF0F3] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-all hover:border-zinc-300">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium text-[#64748B]">Rata-rata Margin</span>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F9] text-[#09090B]">
            <TrendingUp className="h-4 w-4" />
          </div>
        </div>
        <div className="text-[28px] font-semibold tracking-tight text-[#09090B]">
          {summary.averageMarginPercent}%
        </div>
        <div className="flex items-center justify-between text-[10px]">
          <div className="flex items-center gap-1">
            <span className="font-semibold text-[#10B981]">▲ +{summary.marginChangePercent}%</span>
            <span className="font-normal text-[#64748B]">Target 60%</span>
          </div>
          <span className="cursor-default font-medium text-[#64748B]">View Details ↗</span>
        </div>
      </div>
    </div>
  );
}
