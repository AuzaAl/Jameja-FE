"use client";

import { EmptyCartView } from "@/features/customer/components/empty-cart-view";
import { QrBoundView } from "@/features/customer/components/qr-route-page-bridge";

export default function CanonicalEmptyCartPage() {
  return <QrBoundView Component={EmptyCartView} />;
}
