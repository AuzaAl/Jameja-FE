import type { Metadata } from "next";
import { Suspense } from "react";

import { ExpiredView } from "@/features/customer/components/expired-view";

export const metadata: Metadata = {
  title: "Selesai Bersantap",
  description: "Sesi meja telah ditutup.",
};

export default async function TableExpiredPage({ params }: PageProps<"/qr/[meja]/expired">) {
  const { meja } = await params;

  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#FAFAFA]" />}>
      <ExpiredView tableId={meja || "T-4"} />
    </Suspense>
  );
}
