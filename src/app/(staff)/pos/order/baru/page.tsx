import { Suspense } from "react";
import type { Metadata } from "next";
import {
  OrderBuilderView,
  type PosActiveModal,
} from "@/features/pos/components/order-builder-view";
import type { FulfilmentType } from "@/features/pos/components/pos-ui-kit";

export const metadata: Metadata = {
  title: "POS Order Builder | JaMeja",
  description: "Buat pesanan baru Dine In, Pickup, atau Delivery di kasir JaMeja POS.",
};

interface PosOrderBaruPageProps {
  searchParams: Promise<{ meja?: string; mode?: string; modal?: string }>;
}

export default async function PosOrderBaruPage({ searchParams }: PosOrderBaruPageProps) {
  const { meja, mode, modal } = await searchParams;

  let initialMode: FulfilmentType = "Dine In";
  if (mode === "takeaway" || mode === "pickup") {
    initialMode = "Pickup";
  } else if (mode === "delivery") {
    initialMode = "Delivery";
  }

  const validModals = new Set(["hold", "split", "discount", "bayar", "quick-view"]);
  const initialModal: PosActiveModal =
    modal && validModals.has(modal) ? (modal as PosActiveModal) : null;

  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full items-center justify-center bg-white text-xs text-zinc-500">
          Memuat POS Order Builder...
        </div>
      }
    >
      <OrderBuilderView
        initialTableId={meja ?? null}
        initialMode={initialMode}
        initialModal={initialModal}
      />
    </Suspense>
  );
}
