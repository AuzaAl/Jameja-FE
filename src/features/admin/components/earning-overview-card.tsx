"use client";

import { Info, ChevronDown } from "lucide-react";

export function EarningOverviewCard() {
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
          className="border-specular-neutral flex h-[30px] items-center gap-1.5 rounded-[8px] bg-white px-2.5 text-[12.5px] font-medium text-[#1F2937] shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
        >
          <span>This Month</span>
          <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
        </button>
      </div>

      {/* Metric Row */}
      <div className="mt-2 flex items-center gap-2.5">
        <span className="text-[27px] leading-tight font-medium tracking-[-0.54px] text-[#111827]">
          $20,520.32
        </span>
        <span className="flex h-[23px] shrink-0 items-center rounded-full bg-[#161922] px-[9px] text-[11px] font-medium text-white">
          +12.4% ↑
        </span>
      </div>

      {/* Chart Wrap */}
      <div className="relative mt-2 pt-6 pb-1">
        {/* Tooltip positioned over August */}
        <div className="border-specular-neutral absolute top-0 left-[55%] z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-[10px] bg-white px-3 py-1 shadow-[0_6px_16px_rgba(15,23,42,0.06)]">
          <span className="text-[12px] text-[#6B7280]">August :</span>
          <span className="text-[13px] font-semibold text-[#111827]">$8,689.20</span>
        </div>

        {/* SVG Area Line Chart */}
        <div className="relative h-[86px] w-full">
          <svg
            className="h-full w-full overflow-visible"
            viewBox="0 0 447 86"
            preserveAspectRatio="none"
            fill="none"
          >
            <defs>
              <linearGradient id="revenueAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1B6EF3" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#1B6EF3" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Horizontal Grid lines */}
            <line x1="0" y1="15" x2="447" y2="15" stroke="#F3F4F6" strokeWidth="1" />
            <line x1="0" y1="45" x2="447" y2="45" stroke="#F3F4F6" strokeWidth="1" />
            <line x1="0" y1="78" x2="447" y2="78" stroke="#F3F4F6" strokeWidth="1" />

            {/* Vertical grid lines */}
            <line x1="89.4" y1="10" x2="89.4" y2="78" stroke="#F3F4F6" strokeWidth="1" />
            <line x1="178.8" y1="10" x2="178.8" y2="78" stroke="#F3F4F6" strokeWidth="1" />
            <line
              x1="266.2"
              y1="15"
              x2="266.2"
              y2="78"
              stroke="#3B82F6"
              strokeWidth="1"
              strokeDasharray="2 2"
            />
            <line x1="357.6" y1="10" x2="357.6" y2="78" stroke="#F3F4F6" strokeWidth="1" />

            {/* Area Fill */}
            <path
              d="M 0 70 C 45 65, 80 50, 120 54 C 160 58, 200 25, 240 20 C 262 14, 280 18, 320 28 C 360 38, 400 48, 447 38 L 447 86 L 0 86 Z"
              fill="url(#revenueAreaGrad)"
            />

            {/* Curved Line */}
            <path
              d="M 0 70 C 45 65, 80 50, 120 54 C 160 58, 200 25, 240 20 C 262 14, 280 18, 320 28 C 360 38, 400 48, 447 38"
              stroke="#1B6EF3"
              strokeWidth="1.83"
              strokeLinecap="round"
            />

            {/* Active Marker Point at August */}
            <circle cx="266.2" cy="16.5" r="4.5" fill="#1B6EF3" stroke="#FFFFFF" strokeWidth="2" />
          </svg>
        </div>

        {/* Axis Labels */}
        <div className="flex items-center justify-between px-1 pt-1.5 text-[11px] text-[#9CA3AF]">
          <span>Jan</span>
          <span>Feb</span>
          <span>Mar</span>
          <span>Apr</span>
          <span>May</span>
          <span>Jun</span>
        </div>
      </div>
    </div>
  );
}
