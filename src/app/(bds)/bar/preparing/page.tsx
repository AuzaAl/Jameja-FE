import { Suspense } from "react";
import type { Metadata } from "next";
import { BdsBoardView } from "@/features/bds/components/bds-board-view";

export const metadata: Metadata = {
  title: "BDS Sedang Diracik · JaMeja",
  description: "Pesanan minuman yang sedang diracik barista di Bar Display System",
};

export default function BdsPreparingPage() {
  return (
    <Suspense>
      <BdsBoardView mode="preparing" />
    </Suspense>
  );
}
