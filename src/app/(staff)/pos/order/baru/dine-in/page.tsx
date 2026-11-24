import { Suspense } from "react";
import type { Metadata } from "next";
import { OrderBuilderView } from "@/features/pos/components/order-builder-view";

export const metadata: Metadata = {
  title: "POS Dine-In Order | JaMeja",
  description: "Buat pesanan Dine In baru di kasir JaMeja POS.",
};

interface PosOrderDineInPageProps {
  searchParams: Promise<{ meja?: string }>;
}

export default async function PosOrderDineInPage({ searchParams }: PosOrderDineInPageProps) {
  const { meja } = await searchParams;

  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full items-center justify-center bg-white text-xs text-zinc-500">
          Memuat Dine In Order Builder...
        </div>
      }
    >
      <OrderBuilderView initialTableId={meja ?? null} initialMode="Dine In" />
    </Suspense>
  );
}
