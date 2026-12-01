"use client";

import { useKds } from "../kds-context";
import { KdsHeader } from "./kds-header";
import { DisplayHistoryView } from "@/features/display/components/display-history-view";

const KDS_STATION_TABS = ["Semua", "Hot Line", "Cold Station", "Grill"];

export function KdsHistoryClient() {
  const { orders, reopenReady } = useKds();

  return (
    <DisplayHistoryView
      header={<KdsHeader currentTab="history" />}
      title="Riwayat Selesai Dapur"
      subtitle="Arsip tiket pesanan yang telah diserahkan ke runner atau meja."
      orders={orders}
      stationTabs={KDS_STATION_TABS}
      onRecallToReady={reopenReady}
      activeSidebarItem="kitchen"
    />
  );
}
