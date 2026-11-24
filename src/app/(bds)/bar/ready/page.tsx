import { Suspense } from "react";
import type { Metadata } from "next";
import { BdsBoardView } from "@/features/bds/components/bds-board-view";

export const metadata: Metadata = {
  title: "BDS Minuman Siap · JaMeja",
  description: "Pesanan minuman siap saji menunggu runner di Bar Display System",
};

export default function BdsMinumanSiapPage() {
  return (
    <Suspense>
      <BdsBoardView mode="ready" />
    </Suspense>
  );
}
