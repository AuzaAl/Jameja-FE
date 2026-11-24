import type { Metadata } from "next";

import { EmptyCartView } from "@/features/customer/components/empty-cart-view";

export const metadata: Metadata = {
  title: "Keranjang Kosong",
  description: "Pilih aneka hidangan lezat JaMeja untuk santapan Anda.",
};

export default async function TableEmptyCartPage({ params }: PageProps<"/qr/[meja]/cart/empty">) {
  const { meja } = await params;

  return <EmptyCartView tableParam={meja || "T-04"} />;
}
