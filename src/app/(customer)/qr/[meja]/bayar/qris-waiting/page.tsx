import type { Metadata } from "next";
import { Suspense } from "react";

import { QrisWaitingView } from "@/features/customer/components/qris-waiting-view";

export const metadata: Metadata = {
  title: "Verifikasi QRIS",
  description: "Menunggu konfirmasi pembayaran QRIS.",
};

export default async function QrisWaitingPage({
  params,
}: PageProps<"/qr/[meja]/bayar/qris-waiting">) {
  const { meja } = await params;

  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#FAFAFA]" />}>
      <QrisWaitingView tableId={meja || "T-4"} />
    </Suspense>
  );
}
