import { Suspense, type ReactNode } from "react";

import { QrRouteProvider } from "@/features/customer/qr-context";

interface CanonicalQrLayoutProps {
  children: ReactNode;
  params: Promise<{ outlet: string; table: string }>;
}

export default async function CanonicalQrLayout({ children, params }: CanonicalQrLayoutProps) {
  const { outlet, table } = await params;

  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-[#FAFAFA] px-6 text-center text-sm text-[#71717A]">
          Memuat sesi meja...
        </div>
      }
    >
      <QrRouteProvider
        outletSlug={decodeURIComponent(outlet)}
        tableCode={decodeURIComponent(table)}
      >
        {children}
      </QrRouteProvider>
    </Suspense>
  );
}
