"use client";

import { Info, ChevronDown } from "lucide-react";

export function SpendingOverviewCard() {
  return (
    <div className="flex min-w-0 flex-1 flex-col justify-between rounded-2xl border border-[#EEF0F3] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.02)] select-none">
      {/* Card Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-1.5">
          <span className="text-[14px] font-medium text-[#1F2937]">Sales by Category</span>
          <Info className="h-3.5 w-3.5 text-zinc-400" />
        </div>
        <button
          type="button"
          className="flex h-[30px] items-center gap-1.5 rounded-[8px] border border-[#E5E7EB] bg-white px-2.5 text-[12.5px] font-medium text-[#1F2937] shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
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

      {/* Breakdown Section */}
      <div className="mt-3 flex flex-col gap-3">
        <span className="text-[13px] font-medium text-[#111827]">Category Share</span>

        {/* Legend Grid */}
        <div className="grid grid-cols-3 gap-2">
          {/* Item 1 */}
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#1B6EF3]" />
              <span className="truncate text-[12px] text-[#1F2937]">Mains (Curries, Tikka)</span>
            </div>
            <span className="pl-3.5 text-[12px] text-[#6B7280]">$11,280.00 (55%)</span>
          </div>

          {/* Item 2 */}
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#A9C5FF]" />
              <span className="truncate text-[12px] text-[#1F2937]">Breads & Rice (Naan)</span>
            </div>
            <span className="pl-3.5 text-[12px] text-[#6B7280]">$5,130.00 (25%)</span>
          </div>

          {/* Item 3 */}
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#E2E4E9]" />
              <span className="truncate text-[12px] text-[#1F2937]">Beverages & Des.</span>
            </div>
            <span className="pl-3.5 text-[12px] text-[#6B7280]">$4,110.32 (20%)</span>
          </div>
        </div>

        {/* Stacked Distribution Bar */}
        <div className="flex h-[34px] w-full items-stretch overflow-hidden rounded-[4px]">
          <div
            className="h-full w-[55%] transition-all"
            style={{
              background: "linear-gradient(to bottom, #1062E8, #589AFF)",
            }}
            title="Mains: 55%"
          />
          <div
            className="h-full w-[25%] transition-all"
            style={{
              background: "linear-gradient(to bottom, #9EBEFF, #C4D8FF)",
            }}
            title="Breads & Rice: 25%"
          />
          <div
            className="h-full w-[20%] bg-[#F1F2F5] transition-all"
            title="Beverages & Desserts: 20%"
          />
        </div>
      </div>
    </div>
  );
}
