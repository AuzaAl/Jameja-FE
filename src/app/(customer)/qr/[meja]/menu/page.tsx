import type { Metadata } from "next";
import { Suspense } from "react";

import { CustomerMenuView } from "@/features/customer/components/customer-menu-view";

export const metadata: Metadata = {
  title: "Menu Meja",
  description: "Jelajahi menu dan pesan langsung dari meja Anda.",
};

export default async function CustomerMenuPage({ params }: PageProps<"/qr/[meja]/menu">) {
  const { meja } = await params;

  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#FAFAFA]" />}>
      <CustomerMenuView tableId={meja || "T-4"} />
    </Suspense>
  );
}
