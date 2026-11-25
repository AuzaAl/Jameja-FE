"use client";

import { useState } from "react";
import { Info, ChevronDown } from "lucide-react";
import { motion } from "motion/react";
import { AnimatedCounter } from "@/components/shared/animated-counter";

type CategoryPeriod = "This Month" | "Last Month";

interface CategoryItem {
  id: string;
  label: string;
  amount: string;
  percent: number;
  dotColor: string;
  gradient: string;
}

const CATEGORY_DATA: Record<
  CategoryPeriod,
  { total: string; badge: string; items: CategoryItem[] }
> = {
  "This Month": {
    total: "$20,520.32",
    badge: "+12.4% ↑",
    items: [
      {
        id: "mains",
        label: "Mains (Curries, Tikka)",
        amount: "$11,280.00",
        percent: 55,
        dotColor: "#1B6EF3",
        gradient: "linear-gradient(to bottom, #1062E8, #589AFF)",
      },
      {
        id: "breads",
        label: "Breads & Rice (Naan)",
        amount: "$5,130.00",
        percent: 25,
        dotColor: "#A9C5FF",
        gradient: "linear-gradient(to bottom, #9EBEFF, #C4D8FF)",
      },
      {
        id: "beverages",
        label: "Beverages & Des.",
        amount: "$4,110.32",
        percent: 20,
        dotColor: "#E2E4E9",
        gradient: "#F1F2F5",
      },
    ],
  },
  "Last Month": {
    total: "$18,240.00",
    badge: "+8.1% ↑",
    items: [
      {
        id: "mains",
        label: "Mains (Curries, Tikka)",
        amount: "$9,484.80",
        percent: 52,
        dotColor: "#1B6EF3",
        gradient: "linear-gradient(to bottom, #1062E8, #589AFF)",
      },
      {
        id: "breads",
        label: "Breads & Rice (Naan)",
        amount: "$5,107.20",
        percent: 28,
        dotColor: "#A9C5FF",
        gradient: "linear-gradient(to bottom, #9EBEFF, #C4D8FF)",
      },
      {
        id: "beverages",
        label: "Beverages & Des.",
        amount: "$3,648.00",
        percent: 20,
        dotColor: "#E2E4E9",
        gradient: "#F1F2F5",
      },
    ],
  },
};

export function SpendingOverviewCard() {
  const [period, setPeriod] = useState<CategoryPeriod>("This Month");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const current = CATEGORY_DATA[period];

  return (
    <div className="border-specular-neutral flex min-w-0 flex-1 flex-col justify-between rounded-2xl bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.02)] select-none">
      {/* Card Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-1.5">
          <span className="text-[14px] font-medium text-[#1F2937]">Sales by Category</span>
          <Info className="h-3.5 w-3.5 text-zinc-400" />
        </div>
        <button
          type="button"
          onClick={() => setPeriod((prev) => (prev === "This Month" ? "Last Month" : "This Month"))}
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

      {/* Breakdown Section */}
      <div className="mt-2.5 flex flex-col gap-2.5">
        <span className="text-[13px] font-medium text-[#111827]">Category Share</span>

        {/* Legend Grid */}
        <div className="grid grid-cols-3 gap-2">
          {current.items.map((item) => {
            const isDimmed = hoveredId !== null && hoveredId !== item.id;
            return (
              <div
                key={item.id}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`flex cursor-pointer flex-col gap-0.5 transition-opacity duration-150 ${
                  isDimmed ? "opacity-45" : "opacity-100"
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: item.dotColor }}
                  />
                  <span className="truncate text-[12px] text-[#1F2937]">{item.label}</span>
                </div>
                <span className="pl-3.5 text-[12px] text-[#6B7280]">
                  {item.amount} ({item.percent}%)
                </span>
              </div>
            );
          })}
        </div>

        {/* Animated Stacked Distribution Bar */}
        <div
          key={period}
          className="flex h-[34px] w-full items-stretch overflow-hidden rounded-[4px]"
        >
          {current.items.map((item, idx) => {
            const isDimmed = hoveredId !== null && hoveredId !== item.id;
            return (
              <motion.div
                key={item.id}
                initial={{ width: 0 }}
                animate={{ width: `${item.percent}%` }}
                transition={{ duration: 0.65, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`h-full cursor-pointer transition-opacity duration-150 ${
                  isDimmed ? "opacity-45" : "opacity-100"
                }`}
                style={{ background: item.gradient }}
                title={`${item.label}: ${item.amount} (${item.percent}%)`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
