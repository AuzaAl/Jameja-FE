"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { OrderBuilderView } from "@/features/pos/components/order-builder-view";

function DineInOrderContent() {
  const searchParams = useSearchParams();
  const tableId = searchParams.get("meja");

  return <OrderBuilderView initialTableId={tableId} initialMode="Dine In" />;
}

export default function PosOrderDineInPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full items-center justify-center bg-white text-xs text-zinc-500">
          Memuat Dine In Order Builder...
        </div>
      }
    >
      <DineInOrderContent />
    </Suspense>
  );
}
