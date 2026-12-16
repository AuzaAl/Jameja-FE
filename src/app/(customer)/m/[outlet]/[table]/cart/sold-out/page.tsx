"use client";

import { QrBoundView } from "@/features/customer/components/qr-route-page-bridge";
import { SoldOutView } from "@/features/customer/components/sold-out-view";

export default function CanonicalSoldOutPage() {
  return <QrBoundView Component={SoldOutView} />;
}
