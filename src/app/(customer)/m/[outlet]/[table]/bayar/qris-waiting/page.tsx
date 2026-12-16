"use client";

import { QrBoundView } from "@/features/customer/components/qr-route-page-bridge";
import { QrisWaitingView } from "@/features/customer/components/qris-waiting-view";

export default function CanonicalBayarQrisWaitingPage() {
  return <QrBoundView Component={QrisWaitingView} />;
}
