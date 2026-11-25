"use client";

import { useMemo, useState } from "react";
import { Info, ChevronDown } from "lucide-react";
import { AnimatedCounter } from "@/components/shared/animated-counter";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type OrderTab = "all" | "dine_in" | "takeaway";
type PeriodMode = "Yearly" | "H2";

interface CashFlowPoint {
  month: string;
  fullLabel: string;
  value: number;
  isDefaultPeak?: boolean;
}

const DATA_BY_TAB: Record<OrderTab, { total: string; points: CashFlowPoint[] }> = {
  all: {
    total: "$342,323.44",
    points: [
      { month: "Jan", fullLabel: "January 2025", value: 12400 },
      { month: "Feb", fullLabel: "February 2025", value: 18200 },
      { month: "Mar", fullLabel: "March 2025", value: 15100 },
      { month: "Apr", fullLabel: "April 2025", value: 21400 },
      { month: "May", fullLabel: "May 2025", value: 16800 },
      { month: "Jun", fullLabel: "June 2025", value: 23900 },
      { month: "Jul", fullLabel: "July 2025", value: 19100 },
      { month: "Aug", fullLabel: "August 2025", value: 28689.2, isDefaultPeak: true },
      { month: "Sep", fullLabel: "September 2025", value: 20500 },
      { month: "Oct", fullLabel: "October 2025", value: 22400 },
      { month: "Nov", fullLabel: "November 2025", value: 17600 },
      { month: "Dec", fullLabel: "December 2025", value: 25300 },
    ],
  },
  dine_in: {
    total: "$248,910.20",
    points: [
      { month: "Jan", fullLabel: "January 2025", value: 9100 },
      { month: "Feb", fullLabel: "February 2025", value: 13400 },
      { month: "Mar", fullLabel: "March 2025", value: 11200 },
      { month: "Apr", fullLabel: "April 2025", value: 15900 },
      { month: "May", fullLabel: "May 2025", value: 12500 },
      { month: "Jun", fullLabel: "June 2025", value: 17800 },
      { month: "Jul", fullLabel: "July 2025", value: 14100 },
      { month: "Aug", fullLabel: "August 2025", value: 21450.5, isDefaultPeak: true },
      { month: "Sep", fullLabel: "September 2025", value: 15200 },
      { month: "Oct", fullLabel: "October 2025", value: 16800 },
      { month: "Nov", fullLabel: "November 2025", value: 13100 },
      { month: "Dec", fullLabel: "December 2025", value: 18900 },
    ],
  },
  takeaway: {
    total: "$93,413.24",
    points: [
      { month: "Jan", fullLabel: "January 2025", value: 3300 },
      { month: "Feb", fullLabel: "February 2025", value: 4800 },
      { month: "Mar", fullLabel: "March 2025", value: 3900 },
      { month: "Apr", fullLabel: "April 2025", value: 5500 },
      { month: "May", fullLabel: "May 2025", value: 4300 },
      { month: "Jun", fullLabel: "June 2025", value: 6100 },
      { month: "Jul", fullLabel: "July 2025", value: 5000 },
      { month: "Aug", fullLabel: "August 2025", value: 7238.7, isDefaultPeak: true },
      { month: "Sep", fullLabel: "September 2025", value: 5300 },
      { month: "Oct", fullLabel: "October 2025", value: 5600 },
      { month: "Nov", fullLabel: "November 2025", value: 4500 },
      { month: "Dec", fullLabel: "December 2025", value: 6400 },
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
  payload?: Array<{ payload: CashFlowPoint }>;
}

function CashFlowTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;

  return (
    <div className="border-specular-neutral flex flex-col items-center gap-0.5 rounded-[10px] bg-white px-3.5 py-1.5 whitespace-nowrap shadow-[0_8px_20px_rgba(15,23,42,0.08)]">
      <span className="text-[11.5px] text-[#6B7280]">{item.fullLabel} :</span>
      <span className="text-[14.5px] font-semibold text-[#111827]">
        {formatCurrency(item.value)}
      </span>
    </div>
  );
}

export function CashFlowBarChartCard() {
  const [activeTab, setActiveTab] = useState<OrderTab>("all");
  const [period, setPeriod] = useState<PeriodMode>("Yearly");
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const currentData = DATA_BY_TAB[activeTab];
  const chartData = useMemo(() => {
    return period === "Yearly" ? currentData.points : currentData.points.slice(6);
  }, [currentData.points, period]);

  return (
    <div className="border-specular-neutral flex w-full flex-col justify-between rounded-2xl bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.02)] select-none">
      {/* Card Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-1.5">
          <span className="text-[14px] font-medium text-[#1F2937]">Sales Velocity</span>
          <Info className="h-3.5 w-3.5 text-zinc-400" />
        </div>
        <button
          type="button"
          onClick={() => setPeriod((prev) => (prev === "Yearly" ? "H2" : "Yearly"))}
          className="border-specular-neutral flex h-[30px] cursor-pointer items-center gap-1.5 rounded-[8px] bg-white px-2.5 text-[12.5px] font-medium text-[#1F2937] shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
        >
          <span>{period === "Yearly" ? "Yearly" : "Jul – Dec"}</span>
          <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
        </button>
      </div>

      {/* Metric Row */}
      <div className="mt-1.5">
        <AnimatedCounter
          value={currentData.total}
          className="text-[27px] leading-tight font-medium tracking-[-0.54px] text-[#111827]"
        />
      </div>

      {/* Tabs Row */}
      <div className="mt-2.5 flex items-center gap-2">
        {(
          [
            { key: "all", label: "All Orders" },
            { key: "dine_in", label: "Dine-in" },
            { key: "takeaway", label: "Takeaway" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`h-[26px] cursor-pointer rounded-full px-[13px] text-[12px] font-medium transition-all ${
              activeTab === tab.key
                ? "bg-[#161922] text-white"
                : "text-[#4B5563] hover:text-[#111827]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Interactive Recharts Bar Chart */}
      <div className="mt-3 h-[148px] w-full">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart
            key={`${activeTab}-${period}`}
            data={chartData}
            margin={{ top: 8, right: 4, left: -20, bottom: 0 }}
            barCategoryGap="22%"
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <defs>
              <linearGradient id="cashFlowBarActive" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0D5BE0" />
                <stop offset="85%" stopColor="#76A9FF" />
                <stop offset="100%" stopColor="#D9E7FF" />
              </linearGradient>
              <linearGradient id="cashFlowBarIdle" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E5E7EB" />
                <stop offset="100%" stopColor="#F3F4F6" />
              </linearGradient>
            </defs>

            <CartesianGrid vertical={false} stroke="#F3F4F6" />

            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#9CA3AF", fontSize: 11, fontWeight: 500 }}
              dy={4}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#9CA3AF", fontSize: 11 }}
              tickFormatter={(v: number) => `${Math.round(v / 1000)}k`}
              domain={[0, 30000]}
              ticks={[0, 10000, 20000, 30000]}
            />

            <Tooltip
              cursor={{ fill: "rgba(27, 110, 243, 0.04)", radius: 8 }}
              content={<CashFlowTooltip />}
            />

            <Bar
              dataKey="value"
              radius={[7, 7, 3, 3]}
              maxBarSize={38}
              isAnimationActive
              animationDuration={750}
              animationEasing="ease-out"
              onMouseEnter={(_, index) => setHoveredIndex(index)}
            >
              {chartData.map((entry, index) => {
                const isHighlighted =
                  hoveredIndex !== null ? hoveredIndex === index : Boolean(entry.isDefaultPeak);
                return (
                  <Cell
                    key={entry.month}
                    cursor="pointer"
                    fill={isHighlighted ? "url(#cashFlowBarActive)" : "url(#cashFlowBarIdle)"}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
