import type { Metadata } from "next";

import { CardEdcPaymentView } from "@/features/customer/components/card-edc-payment-view";

export const metadata: Metadata = {
  title: "Bayar Kartu EDC",
  description: "Minta mesin EDC nirkabel ke meja Anda.",
};

export default async function CardEdcPaymentPage({ params }: PageProps<"/qr/[meja]/bayar/card">) {
  const { meja } = await params;

  return <CardEdcPaymentView tableId={meja || "T-4"} />;
}
