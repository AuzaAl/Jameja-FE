import { Suspense } from "react";
import type { Metadata } from "next";
import { OrderBuilderView } from "@/features/pos/components/order-builder-view";

export const metadata: Metadata = {
  title: "POS Takeaway Order | JaMeja",
  description: "Buat pesanan Takeaway / Pickup baru di kasir JaMeja POS.",
};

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
