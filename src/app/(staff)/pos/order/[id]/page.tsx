import { Suspense } from "react";
import type { Metadata } from "next";
import { PosOrderDetailView } from "@/features/pos/components/pos-order-detail-view";

export const metadata: Metadata = {
  title: "Detail Pesanan | JaMeja POS",
  description: "Kelola item pesanan meja, cetak KOT, atau proses pembayaran di JaMeja POS.",
};

interface OrderDetailPageProps {
  params: Promise<{ id?: string }>;
}

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full items-center justify-center bg-white text-xs text-zinc-500">
          Memuat Detail Pesanan...
        </div>
      }
    >
      <PosOrderDetailView rawOrderId={id ?? "JM-8492"} />
    </Suspense>
  );
}
