"use client";

import { WaiterMobileShell } from "@/features/waiter/components/waiter-mobile-shell";
import { WaiterEmptyState } from "@/features/waiter/components/waiter-empty-state";

export default function WaiterPanggilanEmptyPage() {
  return (
    <WaiterMobileShell
      headerTitle="Panggilan Tamu"
      headerMeta="0 Aktif"
      activeTab="panggil"
      readyCount={3}
      callCount={0}
    >
      <WaiterEmptyState
        title="Tidak Ada Panggilan Tamu"
        description="Semua permintaan meja sudah ditangani."
      />
    </WaiterMobileShell>
  );
}
