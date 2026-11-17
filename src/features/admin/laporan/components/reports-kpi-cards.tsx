"use client";

import { BarChart3, Banknote, ShoppingBag, TrendingUp } from "lucide-react";
import type { ReportKpiItem } from "../types";

interface ReportsKpiCardsProps {
  items: ReportKpiItem[];
}

export function ReportsKpiCards({ items }: ReportsKpiCardsProps) {
  const getIcon = (id: string) => {
    switch (id) {
      case "kpi-gross-revenue":
        return <BarChart3 className="h-4 w-4 text-[#18181B]" />;
      case "kpi-total-transactions":
        return <Banknote className="h-4 w-4 text-[#18181B]" />;
      case "kpi-aov":
        return <ShoppingBag className="h-4 w-4 text-[#18181B]" />;
      case "kpi-net-profit":
      default:
        return <TrendingUp className="h-4 w-4 text-[#18181B]" />;
    }
  };

  return (
    <div className="grid shrink-0 grid-cols-1 gap-3.5 select-none sm:grid-cols-2 lg:grid-cols-4">
      {items.map((kpi) => (
        <div
          key={kpi.id}
          className="flex h-[140px] flex-col justify-between rounded-[16px] border border-[#EEF0F3] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-all hover:border-zinc-300"
        >
          {/* Header */}
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#64748B]">{kpi.title}</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#E2E8F0]/60 bg-[#F1F5F9] text-[#18181B] shadow-2xs">
              {getIcon(kpi.id)}
            </div>
          </div>

          {/* Value */}
          <div className="text-[26px] font-semibold tracking-tight text-[#09090B]">{kpi.value}</div>

          {/* Footer */}
          <div className="flex items-center justify-between text-[12px]">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-[#065F46]">{kpi.changeText}</span>
              <span className="font-normal text-[#475569]">{kpi.subText}</span>
            </div>
            <button
              type="button"
              className="font-medium text-[#475569] transition-colors hover:text-[#09090B]"
            >
              {kpi.actionText}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
