"use client";

import { useBds } from "../bds-context";
import { BdsHeader } from "./bds-header";
import { DisplayHistoryView } from "@/features/display/components/display-history-view";

const BDS_STATION_TABS = ["Semua", "Bar", "Hot Line", "Cold Station"];

export function BdsHistoryClient() {
  const { orders, reopenReady } = useBds();

  return (
    <DisplayHistoryView
      header={
        <BdsHeader
          currentTab="history"
          title="Riwayat Selesai Bar"
          count={orders.filter((o) => o.status === "served").length}
          filterTabs={BDS_STATION_TABS}
          selectedFilter="Semua"
          onSelectFilter={() => {}}
          isFifoOldestFirst={false}
          onToggleSort={() => {}}
        />
      }
      title="Riwayat Selesai Bar"
      subtitle="Arsip tiket pesanan minuman yang telah selesai diracik dan diserahkan."
      orders={orders}
      stationTabs={BDS_STATION_TABS}
      onRecallToReady={reopenReady}
      activeSidebarItem="bar"
    />
  );
}
