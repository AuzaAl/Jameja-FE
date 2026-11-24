import type { Metadata } from "next";
import { Suspense } from "react";

import { BillView } from "@/features/customer/components/bill-view";

export const metadata: Metadata = {
  title: "Tagihan Meja",
  description: "Rincian tagihan dan pilihan metode pembayaran meja.",
};

export default async function BillPage({ params }: PageProps<"/qr/[meja]/bill">) {
  const { meja } = await params;

  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#FAFAFA]" />}>
      <BillView tableId={meja || "T-4"} />
    </Suspense>
  );
}
