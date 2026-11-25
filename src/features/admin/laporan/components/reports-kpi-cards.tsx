"use client";

import { BarChart3, Banknote, ShoppingBag, TrendingUp } from "lucide-react";
import { AnimatedCounter } from "@/components/shared/animated-counter";
import { StatKpiCard } from "@/components/shared/stat-kpi-card";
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
        <StatKpiCard
          key={kpi.id}
          label={kpi.title}
          value={<AnimatedCounter value={kpi.value} />}
          delta={kpi.changeText}
          deltaTone={kpi.changeText.startsWith("-") ? "negative" : "positive"}
          hint={`${kpi.subText} · ${kpi.actionText}`}
          icon={getIcon(kpi.id)}
          className="h-full rounded-[16px] shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
        />
      ))}
    </div>
  );
}
