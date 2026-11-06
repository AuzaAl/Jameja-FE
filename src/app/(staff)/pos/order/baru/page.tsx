"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { OrderBuilderView } from "@/features/pos/components/order-builder-view";
import type { FulfilmentType } from "@/features/pos/components/pos-ui-kit";

function OrderBaruContent() {
  const searchParams = useSearchParams();
  const tableId = searchParams.get("meja");
  const rawMode = searchParams.get("mode");

  let initialMode: FulfilmentType = "Dine In";
  if (rawMode === "takeaway" || rawMode === "pickup") {
    initialMode = "Pickup";
  } else if (rawMode === "delivery") {
    initialMode = "Delivery";
  }

  return <OrderBuilderView initialTableId={tableId} initialMode={initialMode} />;
}

export default function PosOrderBaruPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full items-center justify-center bg-white text-xs text-zinc-500">
          Memuat POS Order Builder...
        </div>
      }
    >
      <OrderBaruContent />
    </Suspense>
  );
}
