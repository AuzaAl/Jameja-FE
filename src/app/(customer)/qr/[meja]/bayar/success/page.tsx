import type { Metadata } from "next";

import { PaymentSuccessView } from "@/features/customer/components/payment-success-view";

export const metadata: Metadata = {
  title: "Tanda Terima",
  description: "Transaksi pembayaran berhasil.",
};

export default async function PaymentSuccessPage({
  params,
}: PageProps<"/qr/[meja]/bayar/success">) {
  const { meja } = await params;

  return <PaymentSuccessView tableId={meja || "T-4"} />;
}
