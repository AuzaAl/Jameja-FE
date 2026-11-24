"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import type { TopMenuItem } from "../types";

interface TopMenuLeaderboardCardProps {
  items: TopMenuItem[];
}

function formatRupiah(amount: number): string {
  return "Rp " + amount.toLocaleString("id-ID");
}

export function TopMenuLeaderboardCard({ items }: TopMenuLeaderboardCardProps) {
  return (
    <div className="border-specular-neutral flex flex-col gap-4 rounded-[16px] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] select-none lg:p-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold text-[#111827]">
          Top 5 Menu Terlaris (Leaderboard)
        </h2>
        <Link
          href={"/admin/menu" as Route}
          className="flex items-center gap-1 text-[12px] font-medium text-[#2563EB] transition-colors hover:underline"
        >
          Katalog Menu ↗
        </Link>
      </div>

      {/* Leaderboard Stack */}
      <div className="flex flex-col divide-y divide-[#F4F4F5]">
        {items.map((item) => {
          const isFirst = item.rank === 1;

          return (
            <div
              key={item.name}
              className="group -mx-2 flex items-center justify-between gap-3 rounded-[8px] px-2 py-2.5 transition-colors first:pt-0 last:pb-0 hover:bg-[#F9FAFB]"
            >
              {/* Left: Rank badge + Thumbnail + Name/Portions */}
              <div className="flex min-w-0 items-center gap-3">
                {/* Rank Badge */}
                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold ${
                    isFirst ? "bg-[#09090B] text-white shadow-xs" : "bg-[#F1F5F9] text-[#64748B]"
                  }`}
                >
                  {item.rank}
                </div>

                {/* Thumbnail */}
                <div className="border-specular-neutral relative h-[38px] w-[38px] shrink-0 overflow-hidden rounded-[8px] bg-zinc-100">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="38px"
                    className="object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                </div>

                {/* Name & Portions */}
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-[13px] font-semibold text-[#111827] group-hover:text-black">
                    {item.name}
                  </span>
                  <span className="text-[11px] font-normal text-[#6B7280]">
                    {item.portions} porsi
                  </span>
                </div>
              </div>

              {/* Right: Revenue & Margin */}
              <div className="flex shrink-0 flex-col items-end text-right">
                <span className="text-[13px] font-semibold text-[#111827]">
                  {formatRupiah(item.revenue)}
                </span>
                <span className="text-[11px] font-semibold text-[#059669]">
                  +{item.marginPercent}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
