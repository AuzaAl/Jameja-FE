"use client";

import { CartView } from "@/features/customer/components/cart-view";
import { QrBoundView } from "@/features/customer/components/qr-route-page-bridge";

export default function CanonicalCartPage() {
  return <QrBoundView Component={CartView} />;
}
