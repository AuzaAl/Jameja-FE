import type { Metadata } from "next";

import { CartView } from "@/features/customer/components/cart-view";

export const metadata: Metadata = {
  title: "Keranjang",
  description: "Tinjau pesanan sebelum dikirim ke dapur.",
};

export default async function CartPage({ params }: PageProps<"/qr/[meja]/cart">) {
  const { meja } = await params;

  return <CartView tableId={meja || "T-04"} />;
}
