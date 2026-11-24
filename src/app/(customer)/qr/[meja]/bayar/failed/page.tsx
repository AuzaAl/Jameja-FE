import type { Metadata } from "next";

import { PaymentFailedView } from "@/features/customer/components/payment-failed-view";

export const metadata: Metadata = {
  title: "Pembayaran Gagal",
  description: "Pembayaran belum berhasil, silakan coba kembali.",
};

export default async function PaymentFailedPage({ params }: PageProps<"/qr/[meja]/bayar/failed">) {
  const { meja } = await params;

  return <PaymentFailedView tableId={meja || "T-4"} />;
}
