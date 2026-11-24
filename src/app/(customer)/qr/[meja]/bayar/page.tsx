import type { Metadata } from "next";

import { QrisPaymentView } from "@/features/customer/components/qris-payment-view";

export const metadata: Metadata = {
  title: "Bayar QRIS",
  description: "Pembayaran meja menggunakan QRIS.",
};

export default async function QrisPaymentPage({ params }: PageProps<"/qr/[meja]/bayar">) {
  const { meja } = await params;

  return <QrisPaymentView tableId={meja || "T-4"} />;
}
