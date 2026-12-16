"use client";

import { ExpiredView } from "@/features/customer/components/expired-view";
import { QrBoundView } from "@/features/customer/components/qr-route-page-bridge";

export default function CanonicalExpiredPage() {
  return <QrBoundView Component={ExpiredView} />;
}
