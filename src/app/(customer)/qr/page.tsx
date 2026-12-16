import { Suspense } from "react";

import { LegacyQrTokenRedirect } from "@/features/customer/components/qr-route-page-bridge";

interface QrRootPageProps {
  searchParams: Promise<{ token?: string; table?: string }>;
}

export default async function QrRootPage({ searchParams }: QrRootPageProps) {
  const { token, table } = await searchParams;
  const target = token?.trim() || table?.trim() || "";

  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-[#FAFAFA] text-sm text-[#71717A]">
          Memuat meja...
        </div>
      }
    >
      <LegacyQrTokenRedirect token={target} defaultSubpath="welcome" />
    </Suspense>
  );
}
