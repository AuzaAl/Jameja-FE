"use client";

import { CallWaiterView } from "@/features/customer/components/call-waiter-view";
import { QrBoundView } from "@/features/customer/components/qr-route-page-bridge";

export default function CanonicalCallWaiterPage() {
  return <QrBoundView Component={CallWaiterView} />;
}
