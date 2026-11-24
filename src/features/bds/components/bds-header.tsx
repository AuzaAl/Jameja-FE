"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useBds } from "../bds-context";
import { ChevronDown } from "lucide-react";
import type { Route } from "next";

interface BdsHeaderProps {
  currentTab: "order-baru" | "preparing" | "ready";
  title: string;
  count: number;
  overdueCount?: number;
  filterTabs: string[];
  selectedFilter: string;
  onSelectFilter: (tab: string) => void;
  isFifoOldestFirst: boolean;
  onToggleSort: () => void;
}

export function BdsHeader({
  currentTab,
  title,
  count,
  overdueCount = 0,
  filterTabs,
  selectedFilter,
  onSelectFilter,
  isFifoOldestFirst,
  onToggleSort,
}: BdsHeaderProps) {
  const pathname = usePathname();
  const { isSidebarOpen, toggleSidebar } = useBds();
  const [timeStr, setTimeStr] = useState("15:37");

  useEffect(() => {
    function updateTime() {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");
      setTimeStr(`${hours}:${minutes}`);
    }
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const routeLabel =
    currentTab === "order-baru"
      ? "/ Order Baru"
      : currentTab === "preparing"
        ? "/ Preparing"
        : "/ Ready";

  const countBadgeLabel =
    currentTab === "order-baru"
      ? `${count} antrian`
      : currentTab === "preparing"
        ? `${count} disiapkan`
        : `${count} menunggu runner`;

  return (
    <>
      {/* 1. Title Bar (h=72px, border-b, px-6) */}
      <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-[#E4E4E7] bg-white px-6 select-none dark:border-zinc-800 dark:bg-zinc-900">
        {/* Leading: App Mark + Breadcrumb */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleSidebar}
            title={isSidebarOpen ? "Tutup Sidebar Navigasi (⌘B)" : "Buka Sidebar Navigasi (⌘B)"}
            className="flex size-[32px] shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-white transition hover:opacity-90 active:scale-95"
            style={{
              background: "linear-gradient(180deg, #27272A 0%, #09090B 100%)",
              boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.18)",
            }}
          >
            {/* Custom Mini Table Grid icon */}
            <div className="grid grid-cols-2 gap-0.5">
              <span className="size-1 rounded-xs bg-white" />
              <span className="size-1 rounded-xs bg-white/70" />
              <span className="size-1 rounded-xs bg-white/70" />
              <span className="size-1 rounded-xs bg-white" />
            </div>
          </button>

          <div className="flex items-center gap-2 text-[14px]">
            <span className="font-medium text-[#71717A] dark:text-zinc-400">Bar Station</span>
            <span className="font-semibold text-[#09090B] dark:text-zinc-100">{routeLabel}</span>
          </div>

          {/* Quick tab switcher links */}
          <nav className="ml-4 hidden items-center gap-1.5 sm:flex">
            <Link
              href={"/bar" as Route}
              className={`rounded-[8px] px-3 py-1 text-[12px] font-medium transition ${
                pathname === "/bar"
                  ? "bg-[#18181B] text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "text-[#71717A] hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
              }`}
            >
              Order Baru
            </Link>
            <Link
              href={"/bar/preparing" as Route}
              className={`rounded-[8px] px-3 py-1 text-[12px] font-medium transition ${
                pathname === "/bar/preparing"
                  ? "bg-[#18181B] text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "text-[#71717A] hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
              }`}
            >
              Preparing
            </Link>
            <Link
              href={"/bar/ready" as Route}
              className={`rounded-[8px] px-3 py-1 text-[12px] font-medium transition ${
                pathname === "/bar/ready"
                  ? "bg-[#18181B] text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "text-[#71717A] hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
              }`}
            >
              Ready
            </Link>
          </nav>
        </div>

        {/* Trailing: Clock */}
        <div className="text-[24px] font-semibold tracking-tight text-[#09090B] dark:text-zinc-100">
          {timeStr}
        </div>
      </div>

      {/* 2. Status Header (h=84px, border-b, px-6) */}
      <div className="flex h-[84px] shrink-0 items-center justify-between border-b border-[#E4E4E7] bg-white px-6 select-none dark:border-zinc-800 dark:bg-zinc-900">
        {/* Left: Screen Title + Count Chip + Overdue Alert */}
        <div className="flex items-center gap-2.5">
          <h1 className="text-[26px] font-semibold tracking-[-0.6px] text-[#09090B] dark:text-zinc-100">
            {title}
          </h1>

          <div className="flex h-[23px] items-center rounded-full bg-[#F4F4F5] px-2.5 text-[11px] font-medium text-[#71717A] tabular-nums dark:bg-zinc-800 dark:text-zinc-400">
            {countBadgeLabel}
          </div>

          {overdueCount > 0 && currentTab === "preparing" && (
            <div className="flex h-[23px] items-center rounded-full bg-[#FEE2E2] px-2.5 text-[11px] font-semibold text-[#DC2626] tabular-nums dark:bg-red-950/40 dark:text-red-400">
              {overdueCount} overdue
            </div>
          )}
        </div>

        {/* Right: Sort Button + Segmented Control */}
        <div className="flex items-center gap-3.5">
          {/* Sort Button */}
          <button
            type="button"
            onClick={onToggleSort}
            className="flex h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 text-xs font-semibold text-[#09090B] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:bg-zinc-50 active:scale-95 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
          >
            {/* 3-line sort icon */}
            <svg
              className="size-3.5 text-[#09090B] dark:text-zinc-300"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <line x1="2" y1="4" x2="14" y2="4" />
              <line x1="4" y1="8" x2="12" y2="8" />
              <line x1="6" y1="12" x2="10" y2="12" />
            </svg>
            <span>{isFifoOldestFirst ? "Terlama dulu" : "Terbaru dulu"}</span>
            <ChevronDown className="size-3 text-[#71717A]" />
          </button>

          {/* Segmented Tabs */}
          <div className="flex h-[44px] items-center gap-[3px] rounded-[10px] bg-[#F4F4F5] p-[3px] dark:bg-zinc-800">
            {filterTabs.map((tab) => {
              const isActive = selectedFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => onSelectFilter(tab)}
                  className={`h-[38px] cursor-pointer rounded-lg px-3.5 text-xs font-medium transition ${
                    isActive
                      ? "bg-[#09090B] text-white shadow-2xs dark:bg-zinc-100 dark:text-zinc-900"
                      : "text-[#71717A] hover:text-[#09090B] dark:text-zinc-400 dark:hover:text-zinc-200"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
