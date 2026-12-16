"use client";

import { NotificationsView } from "@/features/customer/components/notifications-view";
import { QrBoundView } from "@/features/customer/components/qr-route-page-bridge";

export default function CanonicalNotificationsPage() {
  return <QrBoundView Component={NotificationsView} />;
}
