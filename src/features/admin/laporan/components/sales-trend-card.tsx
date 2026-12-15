"use client";

import { useState } from "react";
import { ArrowUp } from "lucide-react";
import { motion } from "motion/react";
import { AnimatedCounter } from "@/components/shared/animated-counter";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import type { DailyRevenuePoint, DailyVolumeBar, CategoryDistributionItem } from "../types";

interface SalesTrendCardProps {
  revenuePoints: DailyRevenuePoint[];
  volumeBars: DailyVolumeBar[];
  categoryDistribution: CategoryDistributionItem[];
  dateRangeLabel?: string;
  totalRevenueText?: string;
  revenueChangeText?: string;
}

function formatRupiah(amount: number): string {
  return "Rp " + amount.toLocaleString("id-ID");
}

function RevenueTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: DailyRevenuePoint }>;
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;

  return (
    <div className="border-specular-neutral flex flex-col gap-0.5 rounded-[10px] bg-white px-3 py-1.5 shadow-[0_8px_20px_rgba(15,23,42,0.08)]">
      <span className="text-[11px] font-medium text-[#6B7280]">{item.date || item.label}</span>
      <span className="text-[13px] font-semibold text-[#09090B]">{formatRupiah(item.amount)}</span>
    </div>
  );
}

function VolumeTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: DailyVolumeBar }>;
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;

  return (
    <div className="border-specular-neutral flex flex-col gap-0.5 rounded-[10px] bg-white px-3 py-1.5 shadow-[0_8px_20px_rgba(15,23,42,0.08)]">
      <span className="text-[11px] font-medium text-[#6B7280]">{item.dayName}</span>
      <span className="text-[13px] font-semibold text-[#09090B]">{item.orderCount} Order</span>
    </div>
  );
}

export function SalesTrendCard({
  revenuePoints,
  volumeBars,
  categoryDistribution,
  dateRangeLabel = "Periode aktif",
  totalRevenueText = "Rp 0",
  revenueChangeText = "0 Order",
}: SalesTrendCardProps) {
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);
  const [hoveredCat, setHoveredCat] = useState<string | null>(null);

  const totalVolumeOrders = volumeBars.reduce((sum, b) => sum + b.orderCount, 0);
  const avgVolumeOrders =
    volumeBars.length > 0 ? Math.round(totalVolumeOrders / volumeBars.length) : 0;
  const peakVolumeBar = volumeBars.reduce<DailyVolumeBar | null>(
    (peak, bar) => (!peak || bar.orderCount > peak.orderCount ? bar : peak),
    null,
  );

  return (
    <div className="border-specular-neutral flex flex-col gap-4 rounded-[16px] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] select-none lg:p-5">
      {/* Header */}
      <div>
        <h2 className="text-[15px] font-semibold text-[#111827]">
          Tren Penjualan &amp; Margin HPP
        </h2>
        <p className="text-[12px] font-normal text-[#6B7280]">
          Perbandingan omset &amp; volume transaksi · {dateRangeLabel}
        </p>
      </div>

      {/* SECTION 1: Line Chart (Tren Omset Harian) */}
      <div className="border-specular-neutral flex flex-col gap-2 rounded-[12px] bg-[#FAFAFA] p-4">
        {/* Metric Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-3">
            <span className="text-[12px] font-normal text-[#475569]">Tren Omset Harian</span>
            <AnimatedCounter
              value={totalRevenueText}
              className="text-[20px] font-semibold text-[#09090B]"
            />
          </div>
          <div className="flex h-[23px] items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 text-[12px] font-semibold text-[#065F46]">
            <span>{revenueChangeText}</span>
            <ArrowUp className="h-3 w-3 stroke-[2.5]" />
          </div>
        </div>

        {/* Interactive Recharts Area Chart */}
        <div className="h-[136px] w-full">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <AreaChart data={revenuePoints} margin={{ top: 8, right: 6, left: 6, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#3B82F6" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <CartesianGrid vertical={false} stroke="#ECEFF3" />

              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#475569", fontSize: 12 }}
                dy={4}
              />

              <Tooltip
                cursor={{ stroke: "#BFDBFE", strokeWidth: 1.5 }}
                content={<RevenueTooltip />}
              />

              <Area
                type="monotone"
                dataKey="amount"
                stroke="#2563EB"
                strokeWidth={2.5}
                fill="url(#revenueGradient)"
                isAnimationActive
                animationDuration={800}
                animationEasing="ease-out"
                dot={(props) => {
                  const point = props.payload as DailyRevenuePoint;
                  if (!point.isPeak) return <g key={props.key} />;
                  return (
                    <circle
                      key={props.key}
                      cx={props.cx}
                      cy={props.cy}
                      r={5}
                      fill="#2563EB"
                      stroke="#FFFFFF"
                      strokeWidth={2}
                    />
                  );
                }}
                activeDot={{
                  r: 5.5,
                  fill: "#2563EB",
                  stroke: "#FFFFFF",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* SECTION 2: Bar Chart (Volume Transaksi Harian) */}
      <div className="border-specular-neutral flex flex-col gap-3 rounded-[12px] bg-[#FAFAFA] p-4">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-[14px] font-semibold text-[#09090B]">
              Volume Transaksi Harian
            </span>
            <span className="text-[12px] font-normal text-[#475569] tabular-nums">
              {totalVolumeOrders.toLocaleString("id-ID")} Order &middot; Rata-rata{" "}
              {avgVolumeOrders.toLocaleString("id-ID")}/hari
            </span>
          </div>
          <div className="flex h-[23px] items-center rounded-[6px] bg-gradient-to-r from-[#1D4ED8] to-[#2563EB] px-3 text-[12px] font-medium text-white tabular-nums shadow-2xs">
            {peakVolumeBar
              ? `Puncak: ${peakVolumeBar.orderCount.toLocaleString("id-ID")} Order (${peakVolumeBar.dayName})`
              : "Belum ada transaksi"}
          </div>
        </div>

        {/* Interactive Recharts Bar Chart */}
        <div className="h-[164px] w-full">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart
              data={volumeBars}
              margin={{ top: 8, right: 4, left: 4, bottom: 0 }}
              barCategoryGap="20%"
              onMouseLeave={() => setHoveredBarIdx(null)}
            >
              <defs>
                <linearGradient id="volumeBarPeak" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2054DB" />
                  <stop offset="100%" stopColor="#5697F8" />
                </linearGradient>
              </defs>

              <CartesianGrid vertical={false} stroke="#ECEFF3" />

              <XAxis
                dataKey="dayName"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#475569", fontSize: 12 }}
                dy={4}
              />

              <Tooltip
                cursor={{ fill: "rgba(37, 99, 235, 0.05)", radius: 6 }}
                content={<VolumeTooltip />}
              />

              <Bar
                dataKey="orderCount"
                radius={[6, 6, 4, 4]}
                maxBarSize={44}
                isAnimationActive
                animationDuration={750}
                animationEasing="ease-out"
                onMouseEnter={(_, idx) => setHoveredBarIdx(idx)}
              >
                {volumeBars.map((bar, index) => {
                  const isHighlighted =
                    hoveredBarIdx !== null ? hoveredBarIdx === index : Boolean(bar.isPeak);
                  return (
                    <Cell
                      key={`${bar.dayName}-${index}`}
                      cursor="pointer"
                      fill={isHighlighted ? "url(#volumeBarPeak)" : "#EEF2F6"}
                    />
                  );
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* SECTION 3: Distribusi Penjualan Kategori Menu */}
      <div className="border-specular-neutral flex flex-col gap-3 rounded-[12px] bg-[#FAFAFA] p-4">
        <h3 className="text-[14px] font-semibold text-[#09090B]">
          Distribusi Penjualan Kategori Menu
        </h3>

        {/* Horizontal Segmented Progress Bar (animated on mount + interactive hover) */}
        <div className="flex h-[28px] w-full items-center gap-1 overflow-hidden rounded-[8px]">
          {categoryDistribution.map((cat, idx) => {
            const isDimmed = hoveredCat !== null && hoveredCat !== cat.name;
            return (
              <motion.div
                key={cat.name}
                initial={{ width: 0 }}
                animate={{ width: `${cat.percentage}%` }}
                transition={{ duration: 0.65, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                onMouseEnter={() => setHoveredCat(cat.name)}
                onMouseLeave={() => setHoveredCat(null)}
                style={{ background: cat.gradient ?? cat.color }}
                className={`h-full cursor-pointer rounded-[6px] transition-opacity duration-150 ${
                  isDimmed ? "opacity-45" : "opacity-100"
                }`}
                title={`${cat.name}: ${cat.amountText} (${cat.percentage}%)`}
              />
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 pt-0.5 text-[12px]">
          {categoryDistribution.map((cat) => {
            const isDimmed = hoveredCat !== null && hoveredCat !== cat.name;
            return (
              <div
                key={cat.name}
                onMouseEnter={() => setHoveredCat(cat.name)}
                onMouseLeave={() => setHoveredCat(null)}
                className={`flex cursor-pointer items-center gap-2 transition-opacity duration-150 ${
                  isDimmed ? "opacity-45" : "opacity-100"
                }`}
              >
                <span
                  style={{ background: cat.gradient ?? cat.color }}
                  className="h-2 w-2 shrink-0 rounded-full"
                />
                <span className="font-semibold text-[#09090B]">{cat.name}</span>
                <span className="font-normal text-[#475569]">{cat.amountText}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
