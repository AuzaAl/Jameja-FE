"use client";

import { useState, useMemo } from "react";
import { PosSidebarNavigation } from "@/features/pos/components/pos-sidebar-navigation";
import { BdsHeader } from "@/features/bds/components/bds-header";
import { BdsTicketCard } from "@/features/bds/components/bds-ticket-card";
import { BdsEmptyState } from "@/features/bds/components/bds-empty-state";
import { useBds } from "@/features/bds/bds-context";
import type { BdsStation } from "@/features/bds/types";

const STATION_TABS: ("Semua" | BdsStation)[] = [
  "Semua",
  "Hot Line",
  "Cold Station",
  "Grill",
];

export default function BdsPreparingPage() {
  const { orders, isSidebarOpen, setIsSidebarOpen, overdueCount } = useBds();
  const [selectedStation, setSelectedStation] = useState<"Semua" | BdsStation>("Semua");
  const [isFifoOldestFirst, setIsFifoOldestFirst] = useState(true);

  // Filter orders with status === "preparing"
  const preparingOrders = useMemo(() => {
    let list = orders.filter((o) => o.status === "preparing");

    if (selectedStation !== "Semua") {
      list = list.filter((o) => o.station === selectedStation);
    }

    // Strict FIFO sorting
    return list.sort((a, b) => {
      return isFifoOldestFirst
        ? b.elapsedSeconds - a.elapsedSeconds
        : a.elapsedSeconds - b.elapsedSeconds;
    });
  }, [orders, selectedStation, isFifoOldestFirst]);

  return (
    <div className="flex min-h-dvh w-full items-center justify-center overflow-x-auto bg-[#FAFAFA] p-6 font-sans antialiased select-none dark:bg-zinc-950">
      {/* 1. Left Collapsible POS Sidebar Navigation */}
      <PosSidebarNavigation
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeItem="kitchen"
      />

      {/* 2. KDS Window Container (Figcraft: w=1392px, h=852px, rounded-[24px], p=20px, gap=14px) */}
      <div
        className="flex h-[852px] w-full max-w-[1392px] shrink-0 flex-col gap-[14px] rounded-[24px] border border-[#E4E4E6] p-[20px] dark:border-zinc-800"
        style={{
          background: "linear-gradient(180deg, #FFFFFF 0%, #F1F1F4 100%)",
          boxShadow:
            "0 24px 48px rgba(0, 0, 0, 0.07), 0 4px 12px rgba(0, 0, 0, 0.06), inset 0 0 50px rgba(255, 255, 255, 0.5)",
        }}
      >
        {/* Title Bar & Status Header */}
        <BdsHeader
          currentTab="preparing"
          title="Sedang Diracik"
          count={preparingOrders.length}
          overdueCount={overdueCount()}
          filterTabs={STATION_TABS}
          selectedFilter={selectedStation}
          onSelectFilter={(tab) => setSelectedStation(tab as "Semua" | BdsStation)}
          isFifoOldestFirst={isFifoOldestFirst}
          onToggleSort={() => setIsFifoOldestFirst((prev) => !prev)}
        />

        {/* 3. Ticket Grid (Figcraft: h=626px, rounded-[16px], bg=#ffffff, p=10px, gap=16px) */}
        <div className="flex h-[626px] flex-1 items-stretch gap-[16px] overflow-x-auto rounded-[16px] border border-[#E4E4E6]/80 bg-white p-[10px] shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          {preparingOrders.length === 0 ? (
            <BdsEmptyState tab="preparing" />
          ) : (
            preparingOrders.map((order) => (
              <BdsTicketCard key={order.id} order={order} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
