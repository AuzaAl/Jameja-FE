import type { Metadata } from "next";
import { Suspense } from "react";

import { CustomModifierView } from "@/features/customer/components/custom-modifier-view";

export const metadata: Metadata = {
  title: "Kustomisasi Pesanan",
  description: "Pilih topping dan catatan khusus untuk hidangan Anda.",
};

export default async function CustomModifierPage({ params }: PageProps<"/qr/[meja]/custom">) {
  const { meja } = await params;

  return (
    <Suspense fallback={<div className="min-h-dvh bg-white" />}>
      <CustomModifierView tableId={meja || "T-4"} />
    </Suspense>
  );
}
