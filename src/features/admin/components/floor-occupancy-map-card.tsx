"use client";

import { useState } from "react";

export function FloorOccupancyMapCard() {
  const [activeFloor, setActiveFloor] = useState<"floor1" | "floor2">("floor1");

  return (
    <div className="border-specular-neutral flex w-full flex-col gap-3.5 rounded-2xl bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.02)] select-none">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        {/* Left Title & Live Badges */}
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-[16px] font-semibold text-[#09090B]">Floor 1 Occupancy Map</h2>
          <div className="border-specular-status flex h-[23px] items-center rounded-[12px] bg-[#FFFBEB] px-2.5 [--specular-color:#F59E0B]">
            <span className="text-[11px] font-medium text-[#B45309]">5 of 14 In Use (35.7%)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span className="text-[11.5px] font-medium text-zinc-500">Live Sync</span>
          </div>
        </div>

        {/* Right Floor Tabs */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveFloor("floor1")}
            className={`h-[25px] rounded-[6px] px-3 text-[12px] font-medium transition-all ${
              activeFloor === "floor1"
                ? "bg-[#18181B] text-white"
                : "bg-[#F4F4F5] text-zinc-600 hover:text-black"
            }`}
          >
            Floor 1 · Main Hall
          </button>
          <button
            type="button"
            onClick={() => setActiveFloor("floor2")}
            className={`h-[25px] rounded-[6px] px-3 text-[12px] font-medium transition-all ${
              activeFloor === "floor2"
                ? "bg-[#18181B] text-white"
                : "bg-[#F4F4F5] text-zinc-600 hover:text-black"
            }`}
          >
            Floor 2 · Terrace
          </button>
        </div>
      </div>

      {/* Tactical Blueprint Map Canvas */}
      <div className="border-specular-neutral flex w-full flex-col justify-between rounded-[12px] bg-[#F8FAFC] p-3.5">
        {/* Zones Container */}
        <div className="flex flex-col items-stretch gap-3.5 lg:flex-row">
          {/* ZONE A // MAIN DINING HALL */}
          <div className="border-specular-neutral flex min-w-0 flex-1 flex-col justify-between gap-3 rounded-[8px] bg-white/70 p-3">
            <span className="text-[10px] font-semibold tracking-wider text-[#94A3B8] uppercase">
              ZONE A // MAIN DINING HALL
            </span>

            {/* Tables Grid */}
            <div className="flex flex-col gap-5 py-1">
              {/* Row 1 */}
              <div className="flex items-center justify-around gap-2">
                {/* Table T-1 (Round, 2p, Available) */}
                <div className="relative flex flex-col items-center">
                  <div className="mb-0.5 h-1 w-4 rounded-sm bg-[#94A3B8]/60" />
                  <div className="border-specular-neutral flex h-[54px] w-[54px] flex-col items-center justify-center rounded-full bg-white shadow-xs">
                    <span className="text-[12px] leading-tight font-semibold text-[#334155]">
                      T-1
                    </span>
                    <span className="text-[9px] leading-tight font-medium text-[#64748B]">2p</span>
                  </div>
                  <div className="mt-0.5 h-1 w-4 rounded-sm bg-[#94A3B8]/60" />
                </div>

                {/* Table T-2 (Rect, 42m, In Use) */}
                <div className="relative flex flex-col items-center">
                  <div className="mb-0.5 h-1 w-5 rounded-sm bg-[#F59E0B]/60" />
                  <div className="border-specular-status flex h-[54px] w-[68px] flex-col items-center justify-center rounded-[8px] bg-[#FEF3C7] shadow-xs [--specular-color:#F59E0B]">
                    <span className="text-[12px] leading-tight font-semibold text-[#92400E]">
                      T-2
                    </span>
                    <span className="text-[9px] leading-tight font-semibold text-[#B45309]">
                      42m
                    </span>
                  </div>
                  <div className="mt-0.5 h-1 w-5 rounded-sm bg-[#F59E0B]/60" />
                </div>

                {/* Table T-3 (Round, 2p, Available) */}
                <div className="relative flex flex-col items-center">
                  <div className="mb-0.5 h-1 w-4 rounded-sm bg-[#94A3B8]/60" />
                  <div className="border-specular-neutral flex h-[54px] w-[54px] flex-col items-center justify-center rounded-full bg-white shadow-xs">
                    <span className="text-[12px] leading-tight font-semibold text-[#334155]">
                      T-3
                    </span>
                    <span className="text-[9px] leading-tight font-medium text-[#64748B]">2p</span>
                  </div>
                  <div className="mt-0.5 h-1 w-4 rounded-sm bg-[#94A3B8]/60" />
                </div>

                {/* Table T-4 (Rect, Order, Selected/Active) */}
                <div className="relative flex flex-col items-center">
                  <div className="mb-0.5 h-1 w-5 rounded-sm bg-[#2563EB]/60" />
                  <div className="border-specular-status flex h-[54px] w-[68px] flex-col items-center justify-center rounded-[8px] bg-[#DBEAFE] shadow-xs [--specular-color:#2563EB]">
                    <span className="text-[12px] leading-tight font-semibold text-[#1E40AF]">
                      T-4
                    </span>
                    <span className="text-[9px] leading-tight font-semibold text-[#1D4ED8]">
                      Order
                    </span>
                  </div>
                  <div className="mt-0.5 h-1 w-5 rounded-sm bg-[#2563EB]/60" />
                </div>
              </div>

              {/* Row 2 */}
              <div className="flex items-center justify-around gap-2">
                {/* Table T-8 (Rect, 4p, Available) */}
                <div className="relative flex flex-col items-center">
                  <div className="mb-0.5 h-1 w-5 rounded-sm bg-[#94A3B8]/60" />
                  <div className="border-specular-neutral flex h-[54px] w-[68px] flex-col items-center justify-center rounded-[8px] bg-white shadow-xs">
                    <span className="text-[12px] leading-tight font-semibold text-[#334155]">
                      T-8
                    </span>
                    <span className="text-[9px] leading-tight font-medium text-[#64748B]">4p</span>
                  </div>
                  <div className="mt-0.5 h-1 w-5 rounded-sm bg-[#94A3B8]/60" />
                </div>

                {/* Table T-9 (Rect, 18m, In Use) */}
                <div className="relative flex flex-col items-center">
                  <div className="mb-0.5 h-1 w-5 rounded-sm bg-[#F59E0B]/60" />
                  <div className="border-specular-status flex h-[54px] w-[68px] flex-col items-center justify-center rounded-[8px] bg-[#FEF3C7] shadow-xs [--specular-color:#F59E0B]">
                    <span className="text-[12px] leading-tight font-semibold text-[#92400E]">
                      T-9
                    </span>
                    <span className="text-[9px] leading-tight font-semibold text-[#B45309]">
                      18m
                    </span>
                  </div>
                  <div className="mt-0.5 h-1 w-5 rounded-sm bg-[#F59E0B]/60" />
                </div>

                {/* Table T-10 (Rect, 4p, Available) */}
                <div className="relative flex flex-col items-center">
                  <div className="mb-0.5 h-1 w-5 rounded-sm bg-[#94A3B8]/60" />
                  <div className="border-specular-neutral flex h-[54px] w-[68px] flex-col items-center justify-center rounded-[8px] bg-white shadow-xs">
                    <span className="text-[12px] leading-tight font-semibold text-[#334155]">
                      T-10
                    </span>
                    <span className="text-[9px] leading-tight font-medium text-[#64748B]">4p</span>
                  </div>
                  <div className="mt-0.5 h-1 w-5 rounded-sm bg-[#94A3B8]/60" />
                </div>

                {/* Table T-11 (Rect, 4p, Available) */}
                <div className="relative flex flex-col items-center">
                  <div className="mb-0.5 h-1 w-5 rounded-sm bg-[#94A3B8]/60" />
                  <div className="border-specular-neutral flex h-[54px] w-[68px] flex-col items-center justify-center rounded-[8px] bg-white shadow-xs">
                    <span className="text-[12px] leading-tight font-semibold text-[#334155]">
                      T-11
                    </span>
                    <span className="text-[9px] leading-tight font-medium text-[#64748B]">4p</span>
                  </div>
                  <div className="mt-0.5 h-1 w-5 rounded-sm bg-[#94A3B8]/60" />
                </div>
              </div>
            </div>
          </div>

          {/* ZONE B & ZONE C (Right Column) */}
          <div className="flex w-full shrink-0 flex-col gap-3 lg:w-[362px]">
            {/* ZONE B // VIP LOUNGE BOOTHS */}
            <div className="border-specular-status flex flex-col justify-between gap-2 rounded-[8px] bg-[#FAF5FF]/80 p-2.5 [--specular-color:#8B5CF6]">
              <span className="text-[10px] font-semibold tracking-wider text-[#8B5CF6] uppercase">
                ZONE B // VIP LOUNGE BOOTHS
              </span>
              <div className="flex items-center justify-between gap-3">
                {/* Table T-5 (VIP · 19:30) */}
                <div className="relative flex flex-1 flex-col items-center">
                  <div className="mb-0.5 h-1 w-8 rounded-sm bg-[#8B5CF6]/60" />
                  <div className="border-specular-status flex h-[48px] w-full flex-col items-center justify-center rounded-[8px] bg-[#F3E8FF] shadow-xs [--specular-color:#8B5CF6]">
                    <span className="text-[12px] leading-tight font-semibold text-[#6B21A8]">
                      T-5
                    </span>
                    <span className="text-[9px] leading-tight font-semibold text-[#7C3AED]">
                      VIP · 19:30
                    </span>
                  </div>
                  <div className="mt-0.5 h-1 w-8 rounded-sm bg-[#8B5CF6]/60" />
                </div>

                {/* Table T-12 (Reserved) */}
                <div className="relative flex flex-1 flex-col items-center">
                  <div className="mb-0.5 h-1 w-8 rounded-sm bg-[#8B5CF6]/60" />
                  <div className="border-specular-status flex h-[48px] w-full flex-col items-center justify-center rounded-[8px] bg-[#F3E8FF] shadow-xs [--specular-color:#8B5CF6]">
                    <span className="text-[12px] leading-tight font-semibold text-[#6B21A8]">
                      T-12
                    </span>
                    <span className="text-[9px] leading-tight font-semibold text-[#7C3AED]">
                      Reserved
                    </span>
                  </div>
                  <div className="mt-0.5 h-1 w-8 rounded-sm bg-[#8B5CF6]/60" />
                </div>
              </div>
            </div>

            {/* ZONE C // OUTDOOR GARDEN TERRACE */}
            <div className="border-specular-status flex flex-col justify-between gap-2 rounded-[8px] bg-[#F0FDF4]/70 p-2.5 [--specular-color:#16A34A]">
              <span className="text-[10px] font-semibold tracking-wider text-[#16A34A] uppercase">
                ZONE C // OUTDOOR GARDEN TERRACE
              </span>
              <div className="flex items-center justify-between gap-2">
                {/* Table T-6 (64x48, 4p) */}
                <div className="relative flex flex-col items-center">
                  <div className="mb-0.5 h-1 w-5 rounded-sm bg-[#CBD5E1]" />
                  <div className="border-specular-neutral flex h-[48px] w-[64px] flex-col items-center justify-center rounded-[8px] bg-white shadow-xs">
                    <span className="text-[12px] leading-tight font-semibold text-[#334155]">
                      T-6
                    </span>
                    <span className="text-[9px] leading-tight font-medium text-[#64748B]">4p</span>
                  </div>
                  <div className="mt-0.5 h-1 w-5 rounded-sm bg-[#CBD5E1]" />
                </div>

                {/* Table T-7 (48x48, 2p) */}
                <div className="relative flex flex-col items-center">
                  <div className="mb-0.5 h-1 w-4 rounded-sm bg-[#CBD5E1]" />
                  <div className="border-specular-neutral flex h-[48px] w-[48px] flex-col items-center justify-center rounded-[8px] bg-white shadow-xs">
                    <span className="text-[12px] leading-tight font-semibold text-[#334155]">
                      T-7
                    </span>
                    <span className="text-[9px] leading-tight font-medium text-[#64748B]">2p</span>
                  </div>
                  <div className="mt-0.5 h-1 w-4 rounded-sm bg-[#CBD5E1]" />
                </div>

                {/* Table T-13 (64x48, 4p) */}
                <div className="relative flex flex-col items-center">
                  <div className="mb-0.5 h-1 w-5 rounded-sm bg-[#CBD5E1]" />
                  <div className="border-specular-neutral flex h-[48px] w-[64px] flex-col items-center justify-center rounded-[8px] bg-white shadow-xs">
                    <span className="text-[12px] leading-tight font-semibold text-[#334155]">
                      T-13
                    </span>
                    <span className="text-[9px] leading-tight font-medium text-[#64748B]">4p</span>
                  </div>
                  <div className="mt-0.5 h-1 w-5 rounded-sm bg-[#CBD5E1]" />
                </div>

                {/* Table T-14 (48x48, 2p) */}
                <div className="relative flex flex-col items-center">
                  <div className="mb-0.5 h-1 w-4 rounded-sm bg-[#CBD5E1]" />
                  <div className="border-specular-neutral flex h-[48px] w-[48px] flex-col items-center justify-center rounded-[8px] bg-white shadow-xs">
                    <span className="text-[12px] leading-tight font-semibold text-[#334155]">
                      T-14
                    </span>
                    <span className="text-[9px] leading-tight font-medium text-[#64748B]">2p</span>
                  </div>
                  <div className="mt-0.5 h-1 w-4 rounded-sm bg-[#CBD5E1]" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tactical Legend Strip */}
        <div className="border-specular-neutral mt-3 flex h-[28px] items-center justify-between rounded-[6px] bg-white px-3 text-[11px] font-medium text-[#475569]">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#94A3B8]" />
              <span>Available (9)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
              <span>In Use (2)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#8B5CF6]" />
              <span>Hold / Reserved (2)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
              <span>Selected (1)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
