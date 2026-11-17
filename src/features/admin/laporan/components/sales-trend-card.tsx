"use client";

import { useMemo } from "react";
import { ArrowUp } from "lucide-react";
import type { DailyRevenuePoint, DailyVolumeBar, CategoryDistributionItem } from "../types";

interface SalesTrendCardProps {
  revenuePoints: DailyRevenuePoint[];
  volumeBars: DailyVolumeBar[];
  categoryDistribution: CategoryDistributionItem[];
  totalRevenueText?: string;
  revenueChangeText?: string;
}

export function SalesTrendCard({
  revenuePoints,
  volumeBars,
  categoryDistribution,
  totalRevenueText = "Rp 84.520.000",
  revenueChangeText = "+12.4%",
}: SalesTrendCardProps) {
  // Compute SVG coordinates for the smooth curved area chart
  const { pathData, areaData, peakCoords } = useMemo(() => {
    const width = 800;
    const height = 140;
    const paddingX = 20;
    const paddingY = 20;

    const maxAmount = Math.max(...revenuePoints.map((p) => p.amount));
    const minAmount = Math.min(...revenuePoints.map((p) => p.amount)) * 0.7;

    const coords = revenuePoints.map((p, i) => {
      const x = paddingX + (i / (revenuePoints.length - 1)) * (width - 2 * paddingX);
      const normalizedY = (p.amount - minAmount) / (maxAmount - minAmount);
      const y = height - paddingY - normalizedY * (height - 2 * paddingY);
      return { x, y, point: p };
    });

    // Build smooth bezier curve
    let d = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const p0 = coords[i];
      const p1 = coords[i + 1];
      const mx = (p0.x + p1.x) / 2;
      d += ` C ${mx} ${p0.y}, ${mx} ${p1.y}, ${p1.x} ${p1.y}`;
    }

    // Area closed path
    const area = `${d} L ${coords[coords.length - 1].x} ${height} L ${coords[0].x} ${height} Z`;

    const peak = coords.find((c) => c.point.isPeak) || coords[4];

    return {
      pathData: d,
      areaData: area,
      peakCoords: peak,
    };
  }, [revenuePoints]);

  return (
    <div className="flex flex-col gap-6 rounded-[16px] border border-[#EEF0F3] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] select-none lg:p-5">
      {/* Header */}
      <div>
        <h2 className="text-[15px] font-semibold text-[#111827]">
          Tren Penjualan &amp; Margin HPP
        </h2>
        <p className="text-[12px] font-normal text-[#6B7280]">
          Perbandingan omset &amp; margin 1-11 Nov 2026
        </p>
      </div>

      {/* SECTION 1: Line Chart (Tren Omset Harian) */}
      <div className="flex flex-col gap-3 rounded-[12px] border border-[#F0F1F3] bg-[#FAFAFA] p-4">
        {/* Metric Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-3">
            <span className="text-[12px] font-normal text-[#475569]">Tren Omset Harian</span>
            <span className="text-[20px] font-semibold text-[#09090B]">{totalRevenueText}</span>
          </div>
          <div className="flex h-[23px] items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 text-[12px] font-semibold text-[#065F46]">
            <span>{revenueChangeText}</span>
            <ArrowUp className="h-3 w-3 stroke-[2.5]" />
          </div>
        </div>

        {/* SVG Curve Chart */}
        <div className="relative h-[112px] w-full overflow-hidden">
          <svg
            viewBox="0 0 800 112"
            preserveAspectRatio="none"
            className="h-full w-full overflow-visible"
          >
            <defs>
              <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Gradient Area Fill */}
            <path d={areaData} fill="url(#revenueGradient)" />

            {/* Guide line down from peak */}
            {peakCoords && (
              <line
                x1={peakCoords.x}
                y1={peakCoords.y}
                x2={peakCoords.x}
                y2={112}
                stroke="#BFDBFE"
                strokeWidth="1.5"
              />
            )}

            {/* Smooth Stroke Line */}
            <path
              d={pathData}
              fill="none"
              stroke="#2563EB"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Peak Node Marker */}
            {peakCoords && (
              <circle
                cx={peakCoords.x}
                cy={peakCoords.y}
                r="5"
                fill="#2563EB"
                stroke="#FFFFFF"
                strokeWidth="2"
                className="drop-shadow-xs"
              />
            )}
          </svg>
        </div>

        {/* X-axis date labels */}
        <div className="flex items-center justify-between px-1 text-[12px] text-[#475569]">
          {revenuePoints.map((p) => {
            const isPeak = p.isPeak;
            return (
              <span
                key={p.label}
                className={isPeak ? "font-semibold text-[#2563EB]" : "font-normal"}
              >
                {p.label}
              </span>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: Bar Chart (Volume Transaksi Harian) */}
      <div className="flex flex-col gap-4 rounded-[12px] border border-[#F0F1F3] bg-[#FAFAFA] p-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-[14px] font-semibold text-[#09090B]">
              Volume Transaksi Harian
            </span>
            <span className="text-[12px] font-normal text-[#475569]">
              1.482 Order &middot; Rata-rata 135/hari
            </span>
          </div>
          <div className="flex h-[23px] items-center rounded-[6px] bg-gradient-to-r from-[#1D4ED8] to-[#2563EB] px-3 text-[12px] font-medium text-white shadow-2xs">
            Puncak: 240 Order (08 Nov)
          </div>
        </div>

        {/* Bars Container */}
        <div className="flex h-[176px] items-end justify-between gap-1.5 px-2 pt-4 sm:gap-3">
          {volumeBars.map((bar, index) => {
            const maxOrder = 240;
            const barHeightPercent = Math.max(20, Math.round((bar.orderCount / maxOrder) * 100));
            const isPeak = bar.isPeak;

            return (
              <div
                key={`bar-${index}`}
                className="group flex h-full flex-1 cursor-pointer flex-col items-center justify-end gap-2"
                title={`${bar.dayName}: ${bar.orderCount} Order`}
              >
                {/* Bar */}
                <div
                  style={{ height: `${barHeightPercent}%` }}
                  className={`relative flex w-full max-w-[44px] justify-center rounded-[6px] pt-2 transition-all ${
                    isPeak
                      ? "bg-gradient-to-b from-[#2054DB] to-[#5697F8] shadow-xs"
                      : "bg-[#EEF2F6] hover:bg-zinc-200"
                  }`}
                >
                  {isPeak && <div className="h-2.5 w-2.5 rounded-full bg-white shadow-xs" />}
                </div>

                {/* Day label */}
                <span
                  className={`text-[12px] transition-colors ${
                    isPeak
                      ? "font-semibold text-[#2563EB]"
                      : "font-normal text-[#475569] group-hover:text-zinc-900"
                  }`}
                >
                  {bar.dayName}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 3: Distribusi Penjualan Kategori Menu */}
      <div className="flex flex-col gap-3 rounded-[12px] border border-[#F0F1F3] bg-[#FAFAFA] p-4">
        <h3 className="text-[14px] font-semibold text-[#09090B]">
          Distribusi Penjualan Kategori Menu
        </h3>

        {/* Horizontal Segmented Progress Bar (Figcraft exact height: 28px, gap: 4px, rounded: 8px) */}
        <div className="flex h-[28px] w-full items-center gap-1 overflow-hidden rounded-[8px]">
          {categoryDistribution.map((cat) => (
            <div
              key={cat.name}
              style={{
                width: `${cat.percentage}%`,
                background: cat.gradient ?? cat.color,
              }}
              className="h-full rounded-[6px] transition-all hover:opacity-95"
              title={`${cat.name}: ${cat.percentage}%`}
            />
          ))}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 pt-1 text-[12px]">
          {categoryDistribution.map((cat) => (
            <div key={cat.name} className="flex items-center gap-2">
              <span
                style={{ background: cat.gradient ?? cat.color }}
                className="h-2 w-2 shrink-0 rounded-full"
              />
              <span className="font-semibold text-[#09090B]">{cat.name}</span>
              <span className="font-normal text-[#475569]">{cat.amountText}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
