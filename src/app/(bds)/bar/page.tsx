"use client";

import { useState, useMemo } from "react";
import { PosSidebarNavigation } from "@/features/pos/components/pos-sidebar-navigation";
import { BdsHeader } from "@/features/bds/components/bds-header";
import { BdsTicketCard } from "@/features/bds/components/bds-ticket-card";
import { BdsEmptyState } from "@/features/bds/components/bds-empty-state";
import { useBds } from "@/features/bds/bds-context";
import type { BdsFulfillmentType } from "@/features/bds/types";

const FULFILLMENT_TABS: ("Semua" | BdsFulfillmentType)[] = [
  "Semua",
  "Dine-in",
  "Takeaway",
  "Online",
];

export default function BdsOrderBaruPage() {
  const { orders, isSidebarOpen, setIsSidebarOpen } = useBds();
  const [selectedFulfillment, setSelectedFulfillment] = useState<"Semua" | BdsFulfillmentType>(
    "Semua",
  );
  const [isFifoOldestFirst, setIsFifoOldestFirst] = useState(true);

  // Filter orders with status === "new"
  const newOrders = useMemo(() => {
    let list = orders.filter((o) => o.status === "new");

    if (selectedFulfillment !== "Semua") {
      list = list.filter((o) => o.type === selectedFulfillment);
    }

    // Strict FIFO sorting
    return list.sort((a, b) => {
      return isFifoOldestFirst
        ? b.elapsedSeconds - a.elapsedSeconds
        : a.elapsedSeconds - b.elapsedSeconds;
    });
  }, [orders, selectedFulfillment, isFifoOldestFirst]);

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
          currentTab="order-baru"
          title="Order Baru Minuman"
          count={newOrders.length}
          filterTabs={FULFILLMENT_TABS}
          selectedFilter={selectedFulfillment}
          onSelectFilter={(tab) => setSelectedFulfillment(tab as "Semua" | BdsFulfillmentType)}
          isFifoOldestFirst={isFifoOldestFirst}
          onToggleSort={() => setIsFifoOldestFirst((prev) => !prev)}
        />

        {/* 3. Ticket Grid (Figcraft: h=626px, rounded-[16px], bg=#ffffff, p=10px, gap=16px) */}
        <div className="flex h-[626px] flex-1 items-stretch gap-[16px] overflow-x-auto rounded-[16px] border border-[#E4E4E6]/80 bg-white p-[10px] shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          {newOrders.length === 0 ? (
            <BdsEmptyState tab="order-baru" />
          ) : (
            newOrders.map((order) => (
              <BdsTicketCard key={order.id} order={order} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
