import type { Metadata } from "next";

import { SoldOutView } from "@/features/customer/components/sold-out-view";

export const metadata: Metadata = {
  title: "Stok Habis",
  description: "Hidangan di keranjang baru saja habis di dapur.",
};

export default function SoldOutGuardCheckoutPage() {
  return <SoldOutView />;
}
