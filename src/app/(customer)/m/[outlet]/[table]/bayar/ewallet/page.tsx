"use client";

import { EwalletPaymentView } from "@/features/customer/components/ewallet-payment-view";
import { QrBoundView } from "@/features/customer/components/qr-route-page-bridge";

export default function CanonicalBayarEwalletPage() {
  return <QrBoundView Component={EwalletPaymentView} />;
}
