import { Suspense } from "react";
import type { Metadata } from "next";
import { OrderBuilderView } from "@/features/pos/components/order-builder-view";

export const metadata: Metadata = {
  title: "Tambah Item Pesanan | JaMeja POS",
  description: "Tambahkan menu baru ke pesanan meja aktif di JaMeja POS.",
};

interface PosOrderTambahItemPageProps {
  params: Promise<{ id?: string }>;
}

export default async function PosOrderTambahItemPage({ params }: PosOrderTambahItemPageProps) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full items-center justify-center bg-white text-xs text-zinc-500">
          Memuat Order Builder...
        </div>
      }
    >
      <OrderBuilderView
        initialTableId={id || "t-04"}
        initialMode="Dine In"
        isAddingToExistingOrder={true}
      />
    </Suspense>
  );
}
