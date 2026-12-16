"use client";

import { BillView } from "@/features/customer/components/bill-view";
import { QrBoundView } from "@/features/customer/components/qr-route-page-bridge";

export default function CanonicalBillPage() {
  return <QrBoundView Component={BillView} />;
}
