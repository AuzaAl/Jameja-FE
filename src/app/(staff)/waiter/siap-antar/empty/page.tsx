"use client";

import { WaiterMobileShell } from "@/features/waiter/components/waiter-mobile-shell";
import { WaiterEmptyState } from "@/features/waiter/components/waiter-empty-state";

export default function WaiterSiapAntarEmptyPage() {
  return (
    <WaiterMobileShell
      headerTitle="Siap Antar (Ready)"
      headerMeta="0 Antrean"
      activeTab="siap"
      readyCount={0}
      callCount={2}
    >
      <WaiterEmptyState
        title="Semua Hidangan Sudah Diantar"
        description="Antrean Kitchen & Bar saat ini kosong. Kerja bagus!"
      />
    </WaiterMobileShell>
  );
}
