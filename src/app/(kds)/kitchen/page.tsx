"use client";

import { useState, useMemo } from "react";
import { ArrowUpDown } from "lucide-react";
import { PosSidebarNavigation } from "@/features/pos/components/pos-sidebar-navigation";
import { KdsHeader } from "@/features/kds/components/kds-header";
import { KdsTicketCard } from "@/features/kds/components/kds-ticket-card";
import { KdsEmptyState } from "@/features/kds/components/kds-empty-state";
import { useKds } from "@/features/kds/kds-context";
import type { KdsFulfillmentType } from "@/features/kds/types";

const FULFILLMENT_TABS: ("Semua" | KdsFulfillmentType)[] = [
  "Semua",
  "Dine-in",
  "Takeaway",
  "Online",
];

export default function KdsOrderBaruPage() {
  const { orders, startPreparing, isSidebarOpen, setIsSidebarOpen } = useKds();
  const [selectedFulfillment, setSelectedFulfillment] = useState<"Semua" | KdsFulfillmentType>(
    "Semua",
  );
  const [isFifoOldestFirst, setIsFifoOldestFirst] = useState(true);

  // Filter orders with status === "new"
  const newOrders = useMemo(() => {
    let list = orders.filter((o) => o.status === "new");

    if (selectedFulfillment !== "Semua") {
      list = list.filter((o) => o.type === selectedFulfillment);
    }

    // Strict FIFO (First In, First Out = oldest first on the left)
    return list.sort((a, b) => {
      return isFifoOldestFirst
        ? b.elapsedSeconds - a.elapsedSeconds
        : a.elapsedSeconds - b.elapsedSeconds;
    });
  }, [orders, selectedFulfillment, isFifoOldestFirst]);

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
        <KdsHeader currentTab="order-baru" />

        {/* Status Header (84px, px-6, Status Header in Figma) */}
        <div className="flex h-[84px] shrink-0 items-center justify-between border-b border-[#E4E4E7] bg-white px-6 select-none dark:border-zinc-800 dark:bg-zinc-900">
          {/* Header Left: Title (26px, -0.6px) + Count Badge */}
          <div className="flex items-center gap-2.5">
            <h1 className="text-[26px] font-semibold tracking-[-0.6px] text-[#09090B] dark:text-zinc-100">
              Order Baru
            </h1>
            <div className="flex h-[23px] items-center rounded-full bg-[#F4F4F5] px-2.5 text-[11px] font-medium text-[#71717A] dark:bg-zinc-800 dark:text-zinc-400">
              {newOrders.length} antrian
            </div>
          </div>

          {/* Header Right: FIFO Sort Button + Fulfillment Segmented Tabs */}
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

            {/* Fulfillment Segmented Control (h=44px, rounded-[10px], p-[3px], bg-[#F4F4F5]) */}
            <div className="flex h-[44px] items-center gap-[3px] rounded-[10px] bg-[#F4F4F5] p-[3px] dark:bg-zinc-800">
              {FULFILLMENT_TABS.map((tab) => {
                const isActive = selectedFulfillment === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setSelectedFulfillment(tab)}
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

        {/* Ticket Grid (Fixed grid, horizontal scroll, FIFO) with KDS Window gradient */}
        {newOrders.length === 0 ? (
          <KdsEmptyState />
        ) : (
          <main
            className="flex flex-1 scrollbar-thin items-start gap-4 overflow-x-auto p-6"
            style={{
              background: "linear-gradient(180deg, #FFFFFF 0%, #F1F1F4 100%)",
            }}
          >
            {newOrders.map((order) => (
              <KdsTicketCard
                key={order.id}
                order={order}
                onAction={() => startPreparing(order.id)}
                actionText="Mulai Siapkan >>"
              />
            ))}
          </main>
        )}
      </div>
    </div>
  );
}
