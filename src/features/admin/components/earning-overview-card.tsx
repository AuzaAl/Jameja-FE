"use client";

import { useState } from "react";
import { Info, ChevronDown } from "lucide-react";
import { AnimatedCounter } from "@/components/shared/animated-counter";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from "recharts";

type RevenuePeriod = "This Month" | "Last 6 Months";

interface RevenuePoint {
  label: string;
  fullLabel: string;
  value: number;
}

const REVENUE_DATA: Record<
  RevenuePeriod,
  { total: string; badge: string; points: RevenuePoint[] }
> = {
  "This Month": {
    total: "$20,520.32",
    badge: "+12.4% ↑",
    points: [
      { label: "Jan", fullLabel: "January", value: 4200 },
      { label: "Feb", fullLabel: "February", value: 5800 },
      { label: "Mar", fullLabel: "March", value: 5300 },
      { label: "Apr", fullLabel: "April", value: 8689.2 },
      { label: "May", fullLabel: "May", value: 7450 },
      { label: "Jun", fullLabel: "June", value: 6950 },
    ],
  },
  "Last 6 Months": {
    total: "$48,910.80",
    badge: "+18.2% ↑",
    points: [
      { label: "Jul", fullLabel: "July", value: 6400 },
      { label: "Aug", fullLabel: "August", value: 8689.2 },
      { label: "Sep", fullLabel: "September", value: 7900 },
      { label: "Oct", fullLabel: "October", value: 9120 },
      { label: "Nov", fullLabel: "November", value: 8150 },
      { label: "Dec", fullLabel: "December", value: 9850 },
    ],
  },
};

function formatCurrency(value: number): string {
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: RevenuePoint }>;
}

function RevenueTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;

  return (
    <div className="border-specular-neutral flex items-center gap-1.5 rounded-[10px] bg-white px-3 py-1 shadow-[0_6px_16px_rgba(15,23,42,0.06)]">
      <span className="text-[12px] text-[#6B7280]">{item.fullLabel} :</span>
      <span className="text-[13px] font-semibold text-[#111827]">{formatCurrency(item.value)}</span>
    </div>
  );
}

export function EarningOverviewCard() {
  const [period, setPeriod] = useState<RevenuePeriod>("This Month");
  const current = REVENUE_DATA[period];

  return (
    <div className="border-specular-neutral flex min-w-0 flex-1 flex-col justify-between rounded-2xl bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.02)] select-none">
      {/* Card Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-1.5">
          <span className="text-[14px] font-medium text-[#1F2937]">Revenue Trends</span>
          <Info className="h-3.5 w-3.5 text-zinc-400" />
        </div>
        <button
          type="button"
          onClick={() =>
            setPeriod((prev) => (prev === "This Month" ? "Last 6 Months" : "This Month"))
          }
          className="border-specular-neutral flex h-[30px] cursor-pointer items-center gap-1.5 rounded-[8px] bg-white px-2.5 text-[12.5px] font-medium text-[#1F2937] shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
        >
          <span>{period}</span>
          <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
        </button>
      </div>

      {/* Metric Row */}
      <div className="mt-1.5 flex items-center gap-2.5">
        <AnimatedCounter
          value={current.total}
          className="text-[27px] leading-tight font-medium tracking-[-0.54px] text-[#111827]"
        />
        <span className="flex h-[23px] shrink-0 items-center rounded-full bg-[#161922] px-[9px] text-[11px] font-medium text-white">
          {current.badge}
        </span>
      </div>

      {/* Interactive Recharts Area Chart */}
      <div className="mt-2.5 h-[116px] w-full">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <AreaChart
            key={period}
            data={current.points}
            margin={{ top: 8, right: 6, left: 6, bottom: 0 }}
          >
            <defs>
              <linearGradient id="revenueAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1B6EF3" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#1B6EF3" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid stroke="#F3F4F6" strokeDasharray="0" />

            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#9CA3AF", fontSize: 11 }}
              dy={4}
            />

            <Tooltip
              cursor={{ stroke: "#3B82F6", strokeWidth: 1, strokeDasharray: "3 3" }}
              content={<RevenueTooltip />}
            />

            <Area
              type="monotone"
              dataKey="value"
              stroke="#1B6EF3"
              strokeWidth={1.85}
              fill="url(#revenueAreaGrad)"
              isAnimationActive
              animationDuration={800}
              animationEasing="ease-out"
              activeDot={{
                r: 4.5,
                fill: "#1B6EF3",
                stroke: "#FFFFFF",
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
