import { Suspense } from "react";
import type { Metadata } from "next";
import { PosBayarView } from "@/features/pos/components/pos-bayar-view";

export const metadata: Metadata = {
  title: "Bayar Kasir | JaMeja POS",
  description: "Konfirmasi pesanan, pilih metode pembayaran, dan selesaikan tagihan di JaMeja POS.",
};

interface PosBayarPageProps {
  searchParams: Promise<{ meja?: string; orderId?: string; billSplitId?: string }>;
}

export default async function PosBayarPage({ searchParams }: PosBayarPageProps) {
  const { meja, orderId, billSplitId } = await searchParams;

  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full items-center justify-center bg-white text-xs text-zinc-500">
          Memuat Kasir Pembayaran...
        </div>
      }
    >
      <PosBayarView tableParam={meja} orderIdParam={orderId} billSplitIdParam={billSplitId} />
    </Suspense>
  );
}
