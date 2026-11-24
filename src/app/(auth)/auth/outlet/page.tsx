import { Suspense } from "react";
import type { Metadata } from "next";

import { AuthSplitLayout } from "@/features/auth/components/auth-split-layout";
import { OutletView } from "@/features/auth/components/outlet-view";

export const metadata: Metadata = {
  title: "Pilih Outlet Aktif",
  description: "Tentukan lokasi cabang outlet untuk sesi kerja Anda di JaMeja POS.",
};

export default function PilihOutletPage() {
  return (
    <AuthSplitLayout footerRight="JaMeja POS v1.0">
      <Suspense
        fallback={
          <div className="flex h-64 w-full items-center justify-center text-xs text-muted-foreground">
            Memuat outlet...
          </div>
        }
      >
        <OutletView />
      </Suspense>
    </AuthSplitLayout>
  );
}
