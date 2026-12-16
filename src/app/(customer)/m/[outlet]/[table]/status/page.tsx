"use client";

import { OrderStatusView } from "@/features/customer/components/order-status-view";
import { QrBoundView } from "@/features/customer/components/qr-route-page-bridge";

export default function CanonicalStatusPage() {
  return <QrBoundView Component={OrderStatusView} />;
}
