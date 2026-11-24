import type { Metadata } from "next";

import { SoldOutView } from "@/features/customer/components/sold-out-view";

export const metadata: Metadata = {
  title: "Stok Habis",
  description: "Hidangan di keranjang baru saja habis di dapur.",
};

export default async function TableSoldOutGuardCheckoutPage({
  params,
}: PageProps<"/qr/[meja]/cart/sold-out">) {
  const { meja } = await params;

  return <SoldOutView tableId={meja || "T-4"} />;
}
