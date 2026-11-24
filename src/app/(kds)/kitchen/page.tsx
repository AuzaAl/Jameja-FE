import { Suspense } from "react";
import type { Metadata } from "next";
import { KdsBoardView } from "@/features/kds/components/kds-board-view";

export const metadata: Metadata = {
  title: "KDS Order Baru · JaMeja",
  description: "Antrean tiket pesanan baru di Kitchen & Bar Display System",
};

export default function KdsOrderBaruPage() {
  return (
    <Suspense>
      <KdsBoardView mode="order-baru" />
    </Suspense>
  );
}
