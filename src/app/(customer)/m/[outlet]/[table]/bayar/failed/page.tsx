"use client";

import { PaymentFailedView } from "@/features/customer/components/payment-failed-view";
import { QrBoundView } from "@/features/customer/components/qr-route-page-bridge";

export default function CanonicalBayarFailedPage() {
  return <QrBoundView Component={PaymentFailedView} />;
}
