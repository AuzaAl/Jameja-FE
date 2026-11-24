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
      {/* 1. Title Bar (Figcraft: h=72px, bg=#ffffff, rounded-[16px], border border-[#E4E4E6]) */}
      <div className="flex h-[72px] shrink-0 items-center justify-between rounded-[16px] border border-[#E4E4E6]/80 bg-white px-5 shadow-2xs select-none dark:border-zinc-800 dark:bg-zinc-900">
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

      {/* 2. Status Header (Figcraft: h=84px, bg=#ffffff, rounded-[16px], border border-[#E4E4E6]) */}
      <div className="flex h-[84px] shrink-0 items-center justify-between rounded-[16px] border border-[#E4E4E6]/80 bg-white px-5 shadow-2xs select-none dark:border-zinc-800 dark:bg-zinc-900">
        {/* Left: Screen Title + Count Chip + Overdue Alert */}
        <div className="flex items-center gap-3">
          <h1 className="text-[24px] font-semibold tracking-tight text-[#09090B] dark:text-zinc-50">
            {title}
          </h1>

          <span className="rounded-full bg-[#F4F4F4] px-3 py-1 text-[12px] font-medium text-[#52525B] dark:bg-zinc-800 dark:text-zinc-300">
            {countBadgeLabel}
          </span>

          {overdueCount > 0 && currentTab === "preparing" && (
            <span className="rounded-full bg-[#FFE2E2] px-3 py-1 text-[12px] font-medium text-[#DC2626] dark:bg-red-950/60 dark:text-red-400">
              {overdueCount} overdue
            </span>
          )}
        </div>

        {/* Right: Sort Button + Segmented Control */}
        <div className="flex items-center gap-3">
          {/* Sort Button */}
          <button
            type="button"
            onClick={onToggleSort}
            className="flex h-[38px] items-center gap-2 rounded-[8px] border border-[#E4E4E6] bg-white px-3 text-[13px] font-medium text-[#09090B] shadow-2xs transition hover:bg-zinc-50 active:scale-95 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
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

          {/* Segmented Tabs (Figcraft: rounded-[10px], bg=#F4F4F4, p=[3px], gap=[3px]) */}
          <div className="flex items-center gap-[3px] rounded-[10px] bg-[#F4F4F4] p-[3px] dark:bg-zinc-800">
            {filterTabs.map((tab) => {
              const isActive = selectedFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => onSelectFilter(tab)}
                  className={`h-[38px] rounded-[8px] px-3.5 text-[13px] font-medium transition ${
                    isActive
                      ? "bg-[#09090B] text-white shadow-xs dark:bg-zinc-100 dark:text-zinc-900"
                      : "text-[#52525B] hover:text-[#09090B] dark:text-zinc-400 dark:hover:text-zinc-100"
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
