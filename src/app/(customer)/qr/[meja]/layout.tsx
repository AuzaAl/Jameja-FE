import { Suspense } from "react";

import { LegacyQrTokenRedirect } from "@/features/customer/components/qr-route-page-bridge";

interface LegacyQrMejaLayoutProps {
  params: Promise<{ meja: string }>;
}

export default async function LegacyQrMejaLayout({ params }: LegacyQrMejaLayoutProps) {
  const { meja } = await params;

  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-[#FAFAFA] text-sm text-[#71717A]">
          Mengalihkan ke halaman meja...
        </div>
      }
    >
      <LegacyQrTokenRedirect token={decodeURIComponent(meja)} defaultSubpath="menu" />
    </Suspense>
  );
}
