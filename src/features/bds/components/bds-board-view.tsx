"use client";

import { useState, useMemo } from "react";
import { PosSidebarNavigation } from "@/features/pos/components/pos-sidebar-navigation";
import { BdsHeader } from "./bds-header";
import { BdsTicketCard } from "./bds-ticket-card";
import { BdsEmptyState } from "./bds-empty-state";
import { useBds } from "../bds-context";
import type { BdsFulfillmentType, BdsStation } from "../types";

const FULFILLMENT_TABS: ("Semua" | BdsFulfillmentType)[] = [
  "Semua",
  "Dine-in",
  "Takeaway",
  "Online",
];

const STATION_TABS: ("Semua" | BdsStation)[] = ["Semua", "Hot Line", "Cold Station", "Grill"];

const STATUS_MAP = {
  "order-baru": "new",
  preparing: "preparing",
  ready: "ready",
} as const;

export interface BdsBoardViewProps {
  mode: "order-baru" | "preparing" | "ready";
}

/**
 * Full-page client board view for BDS Order Baru, Preparing, and Minuman Siap screens.
 */
export function BdsBoardView({ mode }: BdsBoardViewProps) {
  const { orders, isSidebarOpen, setIsSidebarOpen } = useBds();
  const [selectedFulfillment, setSelectedFulfillment] = useState<"Semua" | BdsFulfillmentType>(
    "Semua",
  );
  const [selectedStation, setSelectedStation] = useState<"Semua" | BdsStation>("Semua");
  const [isFifoOldestFirst, setIsFifoOldestFirst] = useState(true);

  const filteredOrders = useMemo(() => {
    const targetStatus = STATUS_MAP[mode];
    let list = orders.filter((o) => o.status === targetStatus);

    if (mode === "preparing") {
      if (selectedStation !== "Semua") {
        list = list.filter((o) => o.station === selectedStation);
      }
    } else if (selectedFulfillment !== "Semua") {
      list = list.filter((o) => o.type === selectedFulfillment);
    }

    return list.sort((a, b) =>
      isFifoOldestFirst ? b.elapsedSeconds - a.elapsedSeconds : a.elapsedSeconds - b.elapsedSeconds,
    );
  }, [orders, mode, selectedFulfillment, selectedStation, isFifoOldestFirst]);

  const overdueCount = useMemo(
    () => (mode === "preparing" ? filteredOrders.filter((o) => o.isLate).length : 0),
    [mode, filteredOrders],
  );

  const title =
    mode === "order-baru"
      ? "Order Baru Minuman"
      : mode === "preparing"
        ? "Sedang Diracik"
        : "Minuman Siap";

  const tabs = mode === "preparing" ? STATION_TABS : FULFILLMENT_TABS;
  const activeTab = mode === "preparing" ? selectedStation : selectedFulfillment;

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#FAFAFA] font-sans antialiased select-none dark:bg-zinc-950">
      {/* 1. Left Collapsible POS Sidebar Navigation */}
      <PosSidebarNavigation
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeItem="kitchen"
      />

      {/* 2. Full Page BDS Container */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Header & Subheader */}
        <BdsHeader
          currentTab={mode}
          title={title}
          count={filteredOrders.length}
          overdueCount={overdueCount}
          filterTabs={tabs}
          selectedFilter={activeTab}
          onSelectFilter={(tab) => {
            if (mode === "preparing") {
              setSelectedStation(tab as "Semua" | BdsStation);
            } else {
              setSelectedFulfillment(tab as "Semua" | BdsFulfillmentType);
            }
          }}
          isFifoOldestFirst={isFifoOldestFirst}
          onToggleSort={() => setIsFifoOldestFirst((prev) => !prev)}
        />

        {/* 3. Main Full-Width Tickets Grid */}
        {filteredOrders.length === 0 ? (
          <BdsEmptyState tab={mode} />
        ) : (
          <main
            className="flex flex-1 scrollbar-thin items-start gap-4 overflow-x-auto p-6"
            style={{
              background: "linear-gradient(180deg, #FFFFFF 0%, #F1F1F4 100%)",
            }}
          >
            {filteredOrders.map((order) => (
              <BdsTicketCard key={order.id} order={order} />
            ))}
          </main>
        )}
      </div>
    </div>
  );
}
