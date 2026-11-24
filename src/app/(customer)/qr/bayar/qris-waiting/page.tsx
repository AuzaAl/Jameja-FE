import type { Metadata } from "next";
import { Suspense } from "react";

import { QrisWaitingView } from "@/features/customer/components/qris-waiting-view";

export const metadata: Metadata = {
  title: "Verifikasi QRIS",
  description: "Menunggu konfirmasi pembayaran QRIS.",
};

export default function StandaloneQrisWaitingPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#FAFAFA]" />}>
      <QrisWaitingView />
    </Suspense>
  );
}
