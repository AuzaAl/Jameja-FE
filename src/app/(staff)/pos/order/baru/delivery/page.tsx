"use client";

import { Suspense } from "react";
import { OrderBuilderView } from "@/features/pos/components/order-builder-view";

export default function PosOrderDeliveryPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full items-center justify-center bg-white text-xs text-zinc-500">
          Memuat Delivery Order Builder...
        </div>
      }
    >
      <OrderBuilderView initialMode="Delivery" />
    </Suspense>
  );
}
