"use client";

import Image from "next/image";
import type { Route } from "next";
import { useUiStore } from "@/stores/ui-store";
import { DisplayBoardSubheader } from "@/features/display/components/display-board-subheader";
import { DisplayNavTabs } from "@/features/display/components/display-nav-tabs";
import { LiveClock } from "@/features/display/components/live-clock";
import { useBds } from "../bds-context";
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
  const { activeCount } = useBds();
  const sidebarOpen = useUiStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUiStore((s) => s.setSidebarOpen);

  const navItems = [
    {
      href: "/bar" as Route,
      label: "Order Baru",
      status: "new" as const,
      count: activeCount("new"),
    },
    {
      href: "/bar/preparing" as Route,
      label: "Preparing",
      status: "preparing" as const,
      count: activeCount("preparing"),
    },
    {
      href: "/bar/ready" as Route,
      label: "Ready",
      status: "ready" as const,
      count: activeCount("ready"),
    },
    {
      href: "/bar/history" as Route,
      label: "Riwayat",
      status: "served" as const,
      count: activeCount("served"),
    },
  ];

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
      <header className="flex min-h-[72px] shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-6 py-2.5 select-none">
        {/* Leading: App Mark + Display Sub-Page Navigation */}
        <div className="flex flex-wrap items-center gap-y-2">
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
              className="flex size-[36px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[9px] bg-[#131415] shadow-2xs transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-safe:active:scale-95"
            >
              <Image
                src="/images/auth/JamejaLogo.png"
                alt="JaMeja"
                width={36}
                height={36}
                className="size-[36px] object-contain"
              />
            </button>
            <div className="ml-3 h-5 w-px shrink-0 bg-border" />
          </div>

          <DisplayNavTabs ariaLabel="Tampilan Bar" items={navItems} />
        </div>

        {/* Trailing: Isolated Live Clock */}
        <LiveClock />
      </header>

      {/* 2. Status Header (hidden on history view, which passes DisplayBoardSubheader directly) */}
      {currentTab !== "history" && (
        <DisplayBoardSubheader
          title={title}
          countText={countBadgeLabel}
          overdueCount={currentTab === "preparing" ? overdueCount : 0}
          filterTabs={filterTabs}
          filterAriaLabel={currentTab === "preparing" ? "Filter stasiun bar" : "Filter tipe order"}
          selectedFilter={selectedFilter}
          onSelectFilter={onSelectFilter}
          sortLabel={isFifoOldestFirst ? "Terlama dulu" : "Terbaru dulu"}
          sortPressed={isFifoOldestFirst}
          onToggleSort={onToggleSort}
        />
      )}
    </>
  );
}
