"use client";

import { Suspense } from "react";
import { OrderBuilderView } from "@/features/pos/components/order-builder-view";

export default function PosOrderTakeawayPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full items-center justify-center bg-white text-xs text-zinc-500">
          Memuat Takeaway Order Builder...
        </div>
      }
    >
      <OrderBuilderView initialMode="Pickup" />
    </Suspense>
  );
}
