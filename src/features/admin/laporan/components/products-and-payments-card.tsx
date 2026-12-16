"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { motion } from "motion/react";
import { AnimatedCounter } from "@/components/shared/animated-counter";
import {
  PaymentMethodBrandBadge,
  resolveMethodBrandKind,
} from "@/components/shared/payment-brand-logos";
import type { TopMenuItem, PaymentChannelItem } from "../types";

interface ProductsAndPaymentsCardProps {
  topMenus: TopMenuItem[];
  paymentChannels: PaymentChannelItem[];
  totalRevenueText?: string;
  revenueChangeText?: string;
}

function formatRupiah(amount: number): string {
  return "Rp " + amount.toLocaleString("id-ID");
}

export function ProductsAndPaymentsCard({
  topMenus,
  paymentChannels,
  totalRevenueText = "Rp 0",
  revenueChangeText = "0 Order",
}: ProductsAndPaymentsCardProps) {
  const [hoveredChannel, setHoveredChannel] = useState<string | null>(null);

  return (
    <div className="border-specular-neutral flex flex-col gap-5 rounded-[16px] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)] select-none">
      {/* SECTION 1: Top 5 Menu Terlaris (Leaderboard) */}
      <div className="flex flex-col gap-3.5">
        {/* Sec 1 Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-[16px] font-semibold text-[#09090B]">
            Top 5 Menu Terlaris (Leaderboard)
          </h2>
          <Link
            href={"/admin/menu" as Route}
            className="flex items-center gap-1 text-[12px] font-medium text-[#2563EB] transition-colors hover:underline"
          >
            Katalog Menu ↗
          </Link>
        </div>

        {/* Top Menu List (5 rows in #FAFAFA pill containers) */}
        <div className="flex flex-col gap-2">
          {topMenus.map((item) => {
            const isFirst = item.rank === 1;

            return (
              <div
                key={item.name}
                className="border-specular-neutral flex h-[64px] items-center justify-between gap-3 rounded-[10px] bg-[#FAFAFA] px-4 py-2.5 transition-colors hover:bg-zinc-100/70"
              >
                {/* Row Left */}
                <div className="flex min-w-0 items-center gap-2.5">
                  {/* Rank Badge */}
                  <div
                    className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full text-[12px] font-semibold ${
                      isFirst ? "bg-[#09090B] text-white shadow-xs" : "bg-[#E2E8F0] text-[#475569]"
                    }`}
                  >
                    {item.rank}
                  </div>

                  {/* Menu Thumbnail */}
                  <div className="border-specular-neutral relative h-[42px] w-[42px] shrink-0 overflow-hidden rounded-[8px] bg-zinc-100">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="42px"
                      className="object-cover"
                    />
                  </div>

                  {/* Name Col */}
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-[14px] font-semibold text-[#09090B]">
                      {item.name}
                    </span>
                    <span className="text-[12px] font-normal text-[#475569]">
                      {item.portions} porsi
                    </span>
                  </div>
                </div>

                {/* Row Right */}
                <div className="flex shrink-0 flex-col items-end text-right">
                  <span className="text-[14px] font-semibold text-[#09090B]">
                    {formatRupiah(item.revenue)}
                  </span>
                  <span className="text-[12px] font-semibold text-[#065F46]">
                    +{item.marginPercent}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: Metode Pembayaran & Saluran */}
      <div className="flex flex-col gap-3.5">
        {/* Sec 2 Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-[16px] font-semibold text-[#09090B]">
            Metode Pembayaran &amp; Saluran
          </h2>
          <span className="text-[12px] font-normal text-[#475569]">
            Total {paymentChannels.length} Saluran
          </span>
        </div>

        {/* Payment Channel Breakdown Card */}
        <div className="border-specular-neutral flex flex-col gap-3.5 rounded-[12px] bg-[#FAFAFA] p-5">
          {/* Metric Row */}
          <div className="flex items-baseline gap-2.5">
            <AnimatedCounter
              value={totalRevenueText}
              className="text-[24px] font-semibold tracking-tight text-[#09090B]"
            />
            <span className="text-[12.5px] font-medium text-[#52525B] tabular-nums">
              {revenueChangeText}
            </span>
          </div>

          {/* Subtitle */}
          <div className="-mt-1 text-[14px] font-medium text-[#09090B]">
            Proporsi Saluran Transaksi
          </div>

          {/* Legend Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {paymentChannels.map((ch) => {
              const isDimmed = hoveredChannel !== null && hoveredChannel !== ch.name;
              return (
                <div
                  key={ch.name}
                  onMouseEnter={() => setHoveredChannel(ch.name)}
                  onMouseLeave={() => setHoveredChannel(null)}
                  className={`flex cursor-pointer flex-col gap-0.5 transition-opacity duration-150 ${
                    isDimmed ? "opacity-45" : "opacity-100"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#09090B]">
                    <span
                      style={{ background: ch.gradient ?? ch.color }}
                      className="h-2 w-2 shrink-0 rounded-full"
                    />
                    <PaymentMethodBrandBadge
                      kind={resolveMethodBrandKind(ch.name)}
                      bankName={ch.name}
                      size="xs"
                    />
                    <span>{ch.name}</span>
                  </div>
                  <div className="pl-3.5 text-[12px] font-normal text-[#475569] tabular-nums">
                    {formatRupiah(ch.amount)} ({ch.percentage}%)
                  </div>
                </div>
              );
            })}
          </div>

          {/* Horizontal Multi-Segment Progress Bar */}
          <div className="mt-0.5 flex h-[32px] w-full items-center gap-1 overflow-hidden rounded-[8px]">
            {paymentChannels.map((ch, idx) => {
              const isDimmed = hoveredChannel !== null && hoveredChannel !== ch.name;
              return (
                <motion.div
                  key={ch.name}
                  initial={{ width: 0 }}
                  animate={{ width: `${ch.percentage}%` }}
                  transition={{ duration: 0.65, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                  onMouseEnter={() => setHoveredChannel(ch.name)}
                  onMouseLeave={() => setHoveredChannel(null)}
                  style={{ background: ch.gradient ?? ch.color }}
                  className={`h-full cursor-pointer rounded-[6px] transition-opacity duration-150 ${
                    isDimmed ? "opacity-45" : "opacity-100"
                  }`}
                  title={`${ch.name}: ${formatRupiah(ch.amount)} (${ch.percentage}%)`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
