"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  OrderBuilderView,
  type PosActiveModal,
} from "@/features/pos/components/order-builder-view";
import type { FulfilmentType } from "@/features/pos/components/pos-ui-kit";

function OrderBaruContent() {
  const searchParams = useSearchParams();
  const tableId = searchParams.get("meja");
  const rawMode = searchParams.get("mode");
  const rawModal = searchParams.get("modal");

  let initialMode: FulfilmentType = "Dine In";
  if (rawMode === "takeaway" || rawMode === "pickup") {
    initialMode = "Pickup";
  } else if (rawMode === "delivery") {
    initialMode = "Delivery";
  }

  const validModals = new Set(["hold", "split", "discount", "bayar", "quick-view"]);
  const initialModal: PosActiveModal =
    rawModal && validModals.has(rawModal) ? (rawModal as PosActiveModal) : null;

  return (
    <OrderBuilderView
      initialTableId={tableId}
      initialMode={initialMode}
      initialModal={initialModal}
    />
  );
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
