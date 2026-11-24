import type { Metadata } from "next";
import { Suspense } from "react";

import { BillDrawerView } from "@/features/customer/components/bill-drawer-view";

export const metadata: Metadata = {
  title: "Pilih Metode Pembayaran",
  description: "Pilih metode pembayaran untuk tagihan meja.",
};

export default async function BillDrawerPage({ params }: PageProps<"/qr/[meja]/bill/drawer">) {
  const { meja } = await params;

  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#FAFAFA]" />}>
      <BillDrawerView tableId={meja || "T-4"} />
    </Suspense>
  );
}
