"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpDown, ChevronDown } from "lucide-react";
import type { Route } from "next";
import { useUiStore } from "@/stores/ui-store";
import { LiveClock } from "@/features/display/components/live-clock";
import { cn } from "@/lib/utils";

interface BdsHeaderProps {
  currentTab: "order-baru" | "preparing" | "ready" | "history";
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
  const sidebarOpen = useUiStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUiStore((s) => s.setSidebarOpen);

  const routeLabel =
    currentTab === "order-baru"
      ? "/ Order Baru"
      : currentTab === "preparing"
        ? "/ Preparing"
        : currentTab === "ready"
          ? "/ Ready"
          : "/ Riwayat";

  const countBadgeLabel =
    currentTab === "order-baru"
      ? `${count} antrian`
      : currentTab === "preparing"
        ? `${count} disiapkan`
        : currentTab === "ready"
          ? `${count} menunggu runner`
          : `${count} selesai`;

  return (
    <>
      {/* 1. Title Bar */}
      <header className="flex min-h-[72px] shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-6 py-2 select-none">
        {/* Leading: App Mark + Breadcrumb */}
        <div className="flex items-center">
          <div
            aria-hidden={sidebarOpen}
            className={cn(
              "flex items-center overflow-hidden motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]",
              sidebarOpen
                ? "pointer-events-none mr-0 max-w-0 opacity-0"
                : "mr-3 max-w-[48px] opacity-100",
            )}
          >
            <button
              type="button"
              tabIndex={sidebarOpen ? -1 : 0}
              onClick={() => setSidebarOpen(true)}
              title="Buka Sidebar Navigasi (⌘B)"
              aria-label="Buka Sidebar Navigasi"
              data-testid="titlebar-logo-trigger"
              className="flex size-[30px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[8px] bg-[#131415] shadow-2xs transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-safe:active:scale-95"
            >
              <Image
                src="/images/auth/JamejaLogo.png"
                alt="JaMeja"
                width={30}
                height={30}
                className="size-[30px] object-contain"
              />
            </button>
            <div className="ml-3 h-3.5 w-px shrink-0 bg-border" />
          </div>

          <div className="flex items-center gap-2 text-sm">
            <span className="font-medium text-muted-foreground">Bar Station</span>
            <span className="font-semibold text-foreground">{routeLabel}</span>
          </div>

          {/* Quick tab switcher links */}
          <nav aria-label="Tampilan Bar" className="ml-4 hidden items-center gap-1.5 sm:flex">
            <Link
              href={"/bar" as Route}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
                pathname === "/bar"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              Order Baru
            </Link>
            <Link
              href={"/bar/preparing" as Route}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
                pathname === "/bar/preparing"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              Preparing
            </Link>
            <Link
              href={"/bar/ready" as Route}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
                pathname === "/bar/ready"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              Ready
            </Link>
            <Link
              href={"/bar/history" as Route}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
                pathname === "/bar/history"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              Riwayat
            </Link>
          </nav>
        </div>

        {/* Trailing: Isolated Live Clock */}
        <LiveClock />
      </header>

      {/* 2. Status Header (hidden on history view, which renders its own search/filter bar) */}
      {currentTab !== "history" && (
        <div className="flex min-h-[76px] shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-6 py-3 select-none">
          {/* Left: Screen Title + Count Chip + Overdue Alert */}
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[length:var(--fs-kds-title)] font-bold tracking-[-0.02em] text-foreground">
              {title}
            </h1>

            <div className="flex h-6 items-center rounded-full bg-muted px-2.5 text-xs font-medium text-muted-foreground tabular-nums">
              {countBadgeLabel}
            </div>

            {overdueCount > 0 && currentTab === "preparing" && (
              <div className="flex h-6 items-center rounded-full bg-red-100 px-2.5 text-xs font-semibold text-red-700 tabular-nums dark:bg-red-950/50 dark:text-red-400">
                {overdueCount} overdue
              </div>
            )}
          </div>

          {/* Right: Sort Button + Segmented Control */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              aria-pressed={isFifoOldestFirst}
              onClick={onToggleSort}
              className="border-specular-neutral flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-card px-3 text-xs font-semibold text-foreground shadow-2xs transition hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-safe:active:scale-95"
            >
              <ArrowUpDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
              <span>{isFifoOldestFirst ? "Terlama dulu" : "Terbaru dulu"}</span>
              <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
            </button>

            <div
              role="tablist"
              aria-label={currentTab === "preparing" ? "Filter stasiun bar" : "Filter tipe order"}
              className="flex min-h-[44px] items-center gap-1 rounded-[10px] bg-muted p-1"
            >
              {filterTabs.map((tab) => {
                const isActive = selectedFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelectFilter(tab)}
                    className={`h-9 cursor-pointer rounded-lg px-3.5 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
                      isActive
                        ? "bg-primary text-primary-foreground shadow-2xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
