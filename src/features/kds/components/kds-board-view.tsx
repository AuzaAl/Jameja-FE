"use client";

import { useState, useMemo } from "react";
import { ArrowUpDown } from "lucide-react";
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
  const { orders, startPreparing, markReady, markServed, isSidebarOpen, setIsSidebarOpen } =
    useKds();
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
    mode === "order-baru"
      ? "Mulai Siapkan >>"
      : mode === "preparing"
        ? "Tandai Siap >>"
        : "Serahkan >>";

  const handleAction = (orderId: string) => {
    if (mode === "order-baru") startPreparing(orderId);
    else if (mode === "preparing") markReady(orderId);
    else markServed(orderId);
  };

  const tabs = mode === "preparing" ? STATION_TABS : FULFILLMENT_TABS;
  const activeTab = mode === "preparing" ? selectedStation : selectedFulfillment;

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#FAFAFA] font-sans antialiased select-none dark:bg-zinc-950">
      <PosSidebarNavigation
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeItem="kitchen"
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        <KdsHeader currentTab={mode} />

        {/* Status Header */}
        <div className="flex h-[84px] shrink-0 items-center justify-between border-b border-[#E4E4E7] bg-white px-6 select-none dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-2.5">
            <h1 className="text-[26px] font-semibold tracking-[-0.6px] text-[#09090B] dark:text-zinc-100">
              {title}
            </h1>
            <div className="flex h-[23px] items-center rounded-full bg-[#F4F4F5] px-2.5 text-[11px] font-medium text-[#71717A] tabular-nums dark:bg-zinc-800 dark:text-zinc-400">
              {filteredOrders.length} {countSuffix}
            </div>
            {overdueCount > 0 && (
              <div className="flex h-[23px] items-center rounded-full bg-[#FEE2E2] px-2.5 text-[11px] font-semibold text-[#DC2626] tabular-nums dark:bg-red-950/40 dark:text-red-400">
                {overdueCount} overdue
              </div>
            )}
          </div>

          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={() => setIsFifoOldestFirst((prev) => !prev)}
              className="border-specular-neutral flex h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 text-xs font-semibold text-[#09090B] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:bg-zinc-50 active:scale-95 dark:bg-zinc-900 dark:text-zinc-200"
            >
              <ArrowUpDown className="size-3.5 text-[#71717A] dark:text-zinc-400" />
              <span>{isFifoOldestFirst ? "Terlama dulu" : "Terbaru dulu"}</span>
              <span className="text-[10px] text-[#71717A]">∨</span>
            </button>

            <div className="flex h-[44px] items-center gap-[3px] rounded-[10px] bg-[#F4F4F5] p-[3px] dark:bg-zinc-800">
              {tabs.map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      if (mode === "preparing") {
                        setSelectedStation(tab as "Semua" | KdsStation);
                      } else {
                        setSelectedFulfillment(tab as "Semua" | KdsFulfillmentType);
                      }
                    }}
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

        {filteredOrders.length === 0 ? (
          <KdsEmptyState />
        ) : (
          <main
            className="flex flex-1 scrollbar-thin items-start gap-4 overflow-x-auto p-6"
            style={{
              background: "linear-gradient(180deg, #FFFFFF 0%, #F1F1F4 100%)",
            }}
          >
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
