"use client";

import { QrBoundView } from "@/features/customer/components/qr-route-page-bridge";
import { WaiterFeedbackView } from "@/features/customer/components/waiter-feedback-view";

export default function CanonicalCallWaiterFeedbackPage() {
  return <QrBoundView Component={WaiterFeedbackView} />;
}
