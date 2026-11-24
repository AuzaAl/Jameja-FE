import { Suspense } from "react";
import type { Metadata } from "next";
import { KdsBoardView } from "@/features/kds/components/kds-board-view";

export const metadata: Metadata = {
  title: "KDS Siap Diantar · JaMeja",
  description: "Tiket pesanan siap saji untuk diantar runner",
};

export default function KdsReadyPage() {
  return (
    <Suspense>
      <KdsBoardView mode="ready" />
    </Suspense>
  );
}
