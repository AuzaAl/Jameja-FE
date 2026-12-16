"use client";

import { CashPaymentView } from "@/features/customer/components/cash-payment-view";
import { QrBoundView } from "@/features/customer/components/qr-route-page-bridge";

export default function CanonicalBayarCashPage() {
  return <QrBoundView Component={CashPaymentView} />;
}
