"use client";

import { useState, useMemo } from "react";
import { useUiStore } from "@/stores/ui-store";
import { PosSidebarNavigation } from "@/features/pos/components/pos-sidebar-navigation";
import { DisplayBoardSubheader } from "@/features/display/components/display-board-subheader";
import { DisplayEmptyState } from "@/features/display/components/display-empty-state";
import { KdsHeader } from "./kds-header";
import { KdsTicketCard } from "./kds-ticket-card";
import { useKds } from "../kds-context";
import type { KdsFulfillmentType, KdsStation } from "../types";

const FULFILLMENT_TABS: ("Semua" | KdsFulfillmentType)[] = [
  "Semua",
  "Dine-in",
  "Takeaway",
  "Online",
];

const STATION_TABS: ("Semua" | KdsStation)[] = ["Semua", "Hot Line", "Cold Station", "Grill"];

const STATUS_MAP = {
  "order-baru": "new",
  preparing: "preparing",
  ready: "ready",
} as const;

export interface KdsBoardViewProps {
  mode: "order-baru" | "preparing" | "ready";
}

/**
 * Shared client board view for KDS Order Baru, Preparing, and Siap Diantar screens.
 */
export function KdsBoardView({ mode }: KdsBoardViewProps) {
  const { orders, addNewOrder, startPreparing, markReady, markServed, canMarkServed } = useKds();
  const sidebarOpen = useUiStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUiStore((s) => s.setSidebarOpen);
  const [selectedFulfillment, setSelectedFulfillment] = useState<"Semua" | KdsFulfillmentType>(
    "Semua",
  );
  const [selectedStation, setSelectedStation] = useState<"Semua" | KdsStation>("Semua");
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
    mode === "order-baru" ? "Order Baru" : mode === "preparing" ? "Preparing" : "Siap Diantar";

  const countSuffix =
    mode === "order-baru" ? "antrian" : mode === "preparing" ? "disiapkan" : "menunggu runner";

  const isServeBlocked = mode === "ready" && !canMarkServed;

  const actionText =
    mode === "order-baru"
      ? "Mulai Siapkan"
      : mode === "preparing"
        ? "Tandai Siap"
        : isServeBlocked
          ? "Menunggu Runner"
          : "Serahkan";

  const handleAction = (orderId: string) => {
    if (mode === "order-baru") startPreparing(orderId);
    else if (mode === "preparing") markReady(orderId);
    else if (canMarkServed) markServed(orderId);
  };

  const tabs = mode === "preparing" ? STATION_TABS : FULFILLMENT_TABS;
  const activeTab = mode === "preparing" ? selectedStation : selectedFulfillment;

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background font-sans antialiased">
      <PosSidebarNavigation
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeItem="kitchen"
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        <KdsHeader currentTab={mode} />

        <DisplayBoardSubheader
          title={title}
          countText={`${filteredOrders.length} ${countSuffix}`}
          overdueCount={overdueCount}
          filterTabs={tabs}
          filterAriaLabel={mode === "preparing" ? "Filter stasiun dapur" : "Filter tipe order"}
          selectedFilter={activeTab}
          onSelectFilter={(tab) => {
            if (mode === "preparing") {
              setSelectedStation(tab as "Semua" | KdsStation);
            } else {
              setSelectedFulfillment(tab as "Semua" | KdsFulfillmentType);
            }
          }}
          sortLabel={isFifoOldestFirst ? "Terlama dulu" : "Terbaru dulu"}
          sortPressed={isFifoOldestFirst}
          onToggleSort={() => setIsFifoOldestFirst((prev) => !prev)}
        />

        {filteredOrders.length === 0 ? (
          <DisplayEmptyState station="kitchen" mode={mode} onRefresh={addNewOrder} />
        ) : (
          <main className="flex flex-1 scrollbar-thin items-start gap-4 overflow-x-auto bg-gradient-to-b from-background to-muted/50 p-6">
            {filteredOrders.map((order) => (
              <KdsTicketCard
                key={order.id}
                order={order}
                onAction={() => handleAction(order.id)}
                actionText={actionText}
                actionDisabled={isServeBlocked}
              />
            ))}
          </main>
        )}
      </div>
    </div>
  );
}
