"use client";

import { QrBoundView } from "@/features/customer/components/qr-route-page-bridge";
import { QrisPaymentView } from "@/features/customer/components/qris-payment-view";

export default function CanonicalBayarQrisPage() {
  return <QrBoundView Component={QrisPaymentView} />;
}
