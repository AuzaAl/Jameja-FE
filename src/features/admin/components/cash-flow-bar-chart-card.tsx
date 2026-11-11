"use client";

import { useState } from "react";
import { Info, ChevronDown } from "lucide-react";

const MONTHS_DATA = [
  { month: "Jan", height: 36, isHovered: false },
  { month: "Feb", height: 52, isHovered: false },
  { month: "Mar", height: 44, isHovered: false },
  { month: "Apr", height: 60, isHovered: false },
  { month: "May", height: 48, isHovered: false },
  { month: "Jun", height: 68, isHovered: false },
  { month: "Jul", height: 54, isHovered: false },
  {
    month: "Aug",
    height: 86,
    isHovered: true,
    tooltipDate: "August 2025 :",
    tooltipVal: "$8,689.20",
  },
  { month: "Sep", height: 58, isHovered: false },
  { month: "Oct", height: 64, isHovered: false },
  { month: "Nov", height: 50, isHovered: false },
  { month: "Dec", height: 72, isHovered: false },
];

export function CashFlowBarChartCard() {
  const [activeTab, setActiveTab] = useState<"all" | "dine_in" | "takeaway">("all");

  return (
    <div className="flex w-full flex-col justify-between rounded-2xl border border-[#EEF0F3] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.02)] select-none">
      {/* Card Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-1.5">
          <span className="text-[14px] font-medium text-[#1F2937]">Sales Velocity</span>
          <Info className="h-3.5 w-3.5 text-zinc-400" />
        </div>
        <button
          type="button"
          className="flex h-[30px] items-center gap-1.5 rounded-[8px] border border-[#E5E7EB] bg-white px-2.5 text-[12.5px] font-medium text-[#1F2937] shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
        >
          <span>Yearly</span>
          <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
        </button>
      </div>

      {/* Metric Row */}
      <div className="mt-2">
        <span className="text-[27px] leading-tight font-medium tracking-[-0.54px] text-[#111827]">
          $342,323.44
        </span>
      </div>

      {/* Tabs Row */}
      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("all")}
          className={`h-[26px] rounded-full px-[13px] text-[12px] font-medium transition-all ${
            activeTab === "all" ? "bg-[#161922] text-white" : "text-[#4B5563] hover:text-[#111827]"
          }`}
        >
          All Orders
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("dine_in")}
          className={`h-[26px] rounded-full px-[13px] text-[12px] font-medium transition-all ${
            activeTab === "dine_in"
              ? "bg-[#161922] text-white"
              : "text-[#4B5563] hover:text-[#111827]"
          }`}
        >
          Dine-in
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("takeaway")}
          className={`h-[26px] rounded-full px-[13px] text-[12px] font-medium transition-all ${
            activeTab === "takeaway"
              ? "bg-[#161922] text-white"
              : "text-[#4B5563] hover:text-[#111827]"
          }`}
        >
          Takeaway
        </button>
      </div>

      {/* Cash Flow Chart Widget */}
      <div className="relative mt-4 flex items-end gap-2.5 pt-8 pb-1">
        {/* Y-Axis */}
        <div className="flex h-[112px] w-[28px] shrink-0 flex-col items-end justify-between pb-6 text-[11px] text-[#9CA3AF]">
          <span>30k</span>
          <span>20k</span>
          <span>10k</span>
          <span>0k</span>
        </div>

        {/* Bars Container with Grid Lines */}
        <div className="relative h-[112px] flex-1">
          {/* Horizontal Grid lines */}
          <div className="pointer-events-none absolute inset-x-0 top-0 flex h-[88px] flex-col justify-between">
            <div className="w-full border-b border-[#F3F4F6]" />
            <div className="w-full border-b border-[#F3F4F6]" />
            <div className="w-full border-b border-[#F3F4F6]" />
            <div className="w-full border-b border-[#F3F4F6]" />
          </div>

          {/* 12 Bars */}
          <div className="relative z-10 flex h-full w-full items-end justify-between px-2">
            {MONTHS_DATA.map((item) => (
              <div
                key={item.month}
                className="group relative flex cursor-pointer flex-col items-center"
              >
                {/* Tooltip for August (or hover) */}
                {item.isHovered && item.tooltipVal && (
                  <div className="absolute -top-[62px] left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-0.5 rounded-[10px] border border-[#E6E8EC] bg-white px-3.5 py-1.5 whitespace-nowrap shadow-[0_8px_20px_rgba(15,23,42,0.08)]">
                    <span className="text-[11.5px] text-[#6B7280]">{item.tooltipDate}</span>
                    <span className="text-[14.5px] font-semibold text-[#111827]">
                      {item.tooltipVal}
                    </span>
                    {/* Downward triangle arrow */}
                    <div className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-r border-b border-[#E6E8EC] bg-white" />
                  </div>
                )}

                {/* Bar Pill */}
                <div
                  className="w-[34px] rounded-t-[7px] rounded-b-[3px] transition-all"
                  style={{
                    height: `${item.height}px`,
                    background: item.isHovered
                      ? "linear-gradient(to bottom, #0D5BE0 0%, #76A9FF 85%, #D9E7FF 100%)"
                      : "linear-gradient(to bottom, #E5E7EB 0%, #F3F4F6 100%)",
                  }}
                />

                {/* Month Label */}
                <span
                  className={`pt-1.5 text-[11px] transition-colors ${
                    item.isHovered ? "font-semibold text-[#111827]" : "font-medium text-[#9CA3AF]"
                  }`}
                >
                  {item.month}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
