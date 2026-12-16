"use client";

import { PaymentSuccessView } from "@/features/customer/components/payment-success-view";
import { QrBoundView } from "@/features/customer/components/qr-route-page-bridge";

export default function CanonicalBayarSuccessPage() {
  return <QrBoundView Component={PaymentSuccessView} />;
}
