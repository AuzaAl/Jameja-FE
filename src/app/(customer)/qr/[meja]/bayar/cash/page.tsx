import type { Metadata } from "next";

import { CashPaymentView } from "@/features/customer/components/cash-payment-view";

export const metadata: Metadata = {
  title: "Bayar Tunai",
  description: "Tanda terima pembayaran tunai di kasir.",
};

export default async function CashPaymentPage({ params }: PageProps<"/qr/[meja]/bayar/cash">) {
  const { meja } = await params;

  return <CashPaymentView tableId={meja || "T-4"} />;
}
