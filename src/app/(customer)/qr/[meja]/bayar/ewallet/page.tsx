import type { Metadata } from "next";

import { EwalletPaymentView } from "@/features/customer/components/ewallet-payment-view";

export const metadata: Metadata = {
  title: "Bayar E-Wallet",
  description: "Pilih aplikasi e-wallet untuk pembayaran.",
};

export default async function EwalletPaymentPage({
  params,
}: PageProps<"/qr/[meja]/bayar/ewallet">) {
  const { meja } = await params;

  return <EwalletPaymentView tableId={meja || "T-4"} />;
}
