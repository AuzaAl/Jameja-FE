"use client";

import { useState, useMemo } from "react";
import { ArrowUpDown, ChevronDown } from "lucide-react";
import { useUiStore } from "@/stores/ui-store";
import { PosSidebarNavigation } from "@/features/pos/components/pos-sidebar-navigation";
import { KdsHeader } from "./kds-header";
import { KdsTicketCard } from "./kds-ticket-card";
import { KdsEmptyState } from "./kds-empty-state";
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
  const { orders, startPreparing, markReady, markServed } = useKds();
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

  const actionText =
    mode === "order-baru" ? "Mulai Siapkan" : mode === "preparing" ? "Tandai Siap" : "Serahkan";

  const handleAction = (orderId: string) => {
    if (mode === "order-baru") startPreparing(orderId);
    else if (mode === "preparing") markReady(orderId);
    else markServed(orderId);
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

        {/* Status Header */}
        <div className="flex min-h-[76px] shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-6 py-3 select-none">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[length:var(--fs-kds-title)] font-bold tracking-[-0.02em] text-foreground">
              {title}
            </h1>
            <div className="flex h-6 items-center rounded-full bg-muted px-2.5 text-xs font-medium text-muted-foreground tabular-nums">
              {filteredOrders.length} {countSuffix}
            </div>
            {overdueCount > 0 && (
              <div className="flex h-6 items-center rounded-full bg-red-100 px-2.5 text-xs font-semibold text-red-700 tabular-nums dark:bg-red-950/50 dark:text-red-400">
                {overdueCount} overdue
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              aria-pressed={isFifoOldestFirst}
              onClick={() => setIsFifoOldestFirst((prev) => !prev)}
              className="border-specular-neutral flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-card px-3 text-xs font-semibold text-foreground shadow-2xs transition hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-safe:active:scale-95"
            >
              <ArrowUpDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
              <span>{isFifoOldestFirst ? "Terlama dulu" : "Terbaru dulu"}</span>
              <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
            </button>

            <div
              role="tablist"
              aria-label={mode === "preparing" ? "Filter stasiun dapur" : "Filter tipe order"}
              className="flex min-h-[44px] items-center gap-1 rounded-[10px] bg-muted p-1"
            >
              {tabs.map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      if (mode === "preparing") {
                        setSelectedStation(tab as "Semua" | KdsStation);
                      } else {
                        setSelectedFulfillment(tab as "Semua" | KdsFulfillmentType);
                      }
                    }}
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

        {filteredOrders.length === 0 ? (
          <KdsEmptyState />
        ) : (
          <main className="flex flex-1 scrollbar-thin items-start gap-4 overflow-x-auto bg-gradient-to-b from-background to-muted/50 p-6">
            {filteredOrders.map((order) => (
              <KdsTicketCard
                key={order.id}
                order={order}
                onAction={() => handleAction(order.id)}
                actionText={actionText}
              />
            ))}
          </main>
        )}
      </div>
    </div>
  );
}
