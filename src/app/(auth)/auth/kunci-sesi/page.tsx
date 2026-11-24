import { Suspense } from "react";
import type { Metadata } from "next";

import { AuthSplitLayout } from "@/features/auth/components/auth-split-layout";
import { KunciSesiView } from "@/features/auth/components/kunci-sesi-view";

export const metadata: Metadata = {
  title: "Sesi Kasir Terkunci",
  description: "Masukkan PIN kasir untuk membuka kunci terminal operasional JaMeja POS.",
};

export default function KunciSesiPage() {
  return (
    <AuthSplitLayout>
      <Suspense
        fallback={
          <div className="flex h-64 w-full items-center justify-center text-xs text-muted-foreground">
            Memuat kunci sesi...
          </div>
        }
      >
        <KunciSesiView />
      </Suspense>
    </AuthSplitLayout>
  );
}
