"use client";

import { useState, useMemo } from "react";
import { useUiStore } from "@/stores/ui-store";
import { PosSidebarNavigation } from "@/features/pos/components/pos-sidebar-navigation";
import { DisplayEmptyState } from "@/features/display/components/display-empty-state";
import { BdsHeader } from "./bds-header";
import { BdsTicketCard } from "./bds-ticket-card";
import { useBds } from "../bds-context";
import type { BdsFulfillmentType, BdsStation } from "../types";

const FULFILLMENT_TABS: ("Semua" | BdsFulfillmentType)[] = [
  "Semua",
  "Dine-in",
  "Takeaway",
  "Online",
];

const STATION_TABS: ("Semua" | BdsStation)[] = ["Semua", "Bar", "Hot Line", "Cold Station"];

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
  const { orders, addNewOrder } = useBds();
  const sidebarOpen = useUiStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUiStore((s) => s.setSidebarOpen);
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
    <div className="flex h-dvh w-full overflow-hidden bg-background font-sans antialiased">
      {/* 1. Left Collapsible POS Sidebar Navigation */}
      <PosSidebarNavigation
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeItem="bar"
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
          <DisplayEmptyState station="bar" mode={mode} onRefresh={addNewOrder} />
        ) : (
          <main className="flex flex-1 scrollbar-thin items-start gap-4 overflow-x-auto bg-gradient-to-b from-background to-muted/50 p-6">
            {filteredOrders.map((order) => (
              <BdsTicketCard key={order.id} order={order} />
            ))}
          </main>
        )}
      </div>
    </div>
  );
}
