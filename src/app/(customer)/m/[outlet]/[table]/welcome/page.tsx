"use client";

import { QrBoundView } from "@/features/customer/components/qr-route-page-bridge";
import { WelcomeView } from "@/features/customer/components/welcome-view";

export default function CanonicalWelcomePage() {
  return <QrBoundView Component={WelcomeView} />;
}
