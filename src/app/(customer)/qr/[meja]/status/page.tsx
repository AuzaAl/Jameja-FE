import type { Metadata } from "next";

import { OrderStatusView } from "@/features/customer/components/order-status-view";

export const metadata: Metadata = {
  title: "Status Pesanan",
  description: "Pantau progres hidangan Anda di dapur.",
};

export default async function OrderStatusPage({ params }: PageProps<"/qr/[meja]/status">) {
  const { meja } = await params;

  return <OrderStatusView tableId={meja || "T-04"} />;
}
