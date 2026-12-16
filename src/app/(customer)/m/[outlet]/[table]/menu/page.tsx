"use client";

import { CustomerMenuView } from "@/features/customer/components/customer-menu-view";
import { QrBoundView } from "@/features/customer/components/qr-route-page-bridge";

export default function CanonicalMenuPage() {
  return <QrBoundView Component={CustomerMenuView} />;
}
