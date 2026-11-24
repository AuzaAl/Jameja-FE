import { Suspense } from "react";
import type { Metadata } from "next";
import { BdsBoardView } from "@/features/bds/components/bds-board-view";

export const metadata: Metadata = {
  title: "BDS Order Baru · JaMeja",
  description: "Antrean tiket pesanan minuman baru di Bar Display System",
};

export default function BdsOrderBaruPage() {
  return (
    <Suspense>
      <BdsBoardView mode="order-baru" />
    </Suspense>
  );
}
