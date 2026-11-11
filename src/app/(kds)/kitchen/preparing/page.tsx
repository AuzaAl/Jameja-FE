"use client";

import { useState, useMemo } from "react";
import { ArrowUpDown } from "lucide-react";
import { PosSidebarNavigation } from "@/features/pos/components/pos-sidebar-navigation";
import { KdsHeader } from "@/features/kds/components/kds-header";
import { KdsTicketCard } from "@/features/kds/components/kds-ticket-card";
import { KdsEmptyState } from "@/features/kds/components/kds-empty-state";
import { useKds } from "@/features/kds/kds-context";
import type { KdsStation } from "@/features/kds/types";

const STATION_TABS: ("Semua" | KdsStation)[] = ["Semua", "Hot Line", "Cold Station", "Grill"];

export default function KdsPreparingPage() {
  const { orders, markReady, isSidebarOpen, setIsSidebarOpen } = useKds();
  const [selectedStation, setSelectedStation] = useState<"Semua" | KdsStation>("Semua");
  const [isFifoOldestFirst, setIsFifoOldestFirst] = useState(true);

  // Filter orders with status === "preparing"
  const preparingOrders = useMemo(() => {
    let list = orders.filter((o) => o.status === "preparing");

    if (selectedStation !== "Semua") {
      list = list.filter((o) => o.station === selectedStation);
    }

    // Strict FIFO: oldest preparing ticket first
    return list.sort((a, b) => {
      return isFifoOldestFirst
        ? b.elapsedSeconds - a.elapsedSeconds
        : a.elapsedSeconds - b.elapsedSeconds;
    });
  }, [orders, selectedStation, isFifoOldestFirst]);

  const overdueCount = useMemo(() => {
    return preparingOrders.filter((o) => o.isLate).length;
  }, [preparingOrders]);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#FAFAFA] font-sans antialiased select-none dark:bg-zinc-950">
      {/* 1. Left Collapsible POS Sidebar Navigation */}
      <PosSidebarNavigation
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeItem="kitchen"
      />

      {/* 2. Main Work Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* KDS Top Bar with JaMeja Logo and Realtime Clock */}
        <KdsHeader currentTab="preparing" />

        {/* Status Header (84px, px-6, Status Header in Figma) */}
        <div className="flex h-[84px] shrink-0 items-center justify-between border-b border-[#E4E4E7] bg-white px-6 select-none dark:border-zinc-800 dark:bg-zinc-900">
          {/* Header Left: Title (26px, -0.6px) + Preparing Badge + Overdue Alert */}
          <div className="flex items-center gap-2.5">
            <h1 className="text-[26px] font-semibold tracking-[-0.6px] text-[#09090B] dark:text-zinc-100">
              Preparing
            </h1>
            <div className="flex h-[23px] items-center rounded-full bg-[#F4F4F5] px-2.5 text-[11px] font-medium text-[#71717A] dark:bg-zinc-800 dark:text-zinc-400">
              {preparingOrders.length} disiapkan
            </div>
            {overdueCount > 0 && (
              <div className="flex h-[23px] items-center rounded-full bg-[#FEE2E2] px-2.5 text-[11px] font-semibold text-[#DC2626] dark:bg-red-950/40 dark:text-red-400">
                {overdueCount} overdue
              </div>
            )}
          </div>

          {/* Header Right: FIFO Sort Button + Station Segmented Tabs */}
          <div className="flex items-center gap-3.5">
            {/* FIFO Sort Dropdown / Toggle Button */}
            <button
              type="button"
              onClick={() => setIsFifoOldestFirst((prev) => !prev)}
              className="flex h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 text-xs font-semibold text-[#09090B] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:bg-zinc-50 active:scale-95 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
            >
              <ArrowUpDown className="size-3.5 text-[#71717A] dark:text-zinc-400" />
              <span>{isFifoOldestFirst ? "Terlama dulu" : "Terbaru dulu"}</span>
              <span className="text-[10px] text-[#71717A]">∨</span>
            </button>

            {/* Station Segmented Control (h=44px, rounded-[10px], p-[3px], bg-[#F4F4F5]) */}
            <div className="flex h-[44px] items-center gap-[3px] rounded-[10px] bg-[#F4F4F5] p-[3px] dark:bg-zinc-800">
              {STATION_TABS.map((tab) => {
                const isActive = selectedStation === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setSelectedStation(tab)}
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

        {/* Ticket Grid with KDS Window gradient */}
        {preparingOrders.length === 0 ? (
          <KdsEmptyState />
        ) : (
          <main
            className="flex flex-1 scrollbar-thin items-start gap-4 overflow-x-auto p-6"
            style={{
              background: "linear-gradient(180deg, #FFFFFF 0%, #F1F1F4 100%)",
            }}
          >
            {preparingOrders.map((order) => (
              <KdsTicketCard
                key={order.id}
                order={order}
                onAction={() => markReady(order.id)}
                actionText="Tandai Siap >>"
              />
            ))}
          </main>
        )}
      </div>
    </div>
  );
}
