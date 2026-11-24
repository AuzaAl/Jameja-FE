import { Suspense } from "react";
import type { Metadata } from "next";
import { KdsBoardView } from "@/features/kds/components/kds-board-view";

export const metadata: Metadata = {
  title: "KDS Preparing · JaMeja",
  description: "Tiket pesanan yang sedang dimasak di Kitchen & Bar Display System",
};

export default function KdsPreparingPage() {
  return (
    <Suspense>
      <KdsBoardView mode="preparing" />
    </Suspense>
  );
}
