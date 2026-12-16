"use client";

import { CardEdcPaymentView } from "@/features/customer/components/card-edc-payment-view";
import { QrBoundView } from "@/features/customer/components/qr-route-page-bridge";

export default function CanonicalBayarCardPage() {
  return <QrBoundView Component={CardEdcPaymentView} />;
}
