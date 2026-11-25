import { Suspense } from "react";
import type { Metadata } from "next";

import { AuthSplitLayout } from "@/features/auth/components/auth-split-layout";
import { ForbiddenView } from "@/features/auth/components/forbidden-view";

export const metadata: Metadata = {
  title: "Otorisasi Supervisor",
  description:
    "Otorisasi PIN supervisor diperlukan untuk melanjutkan tindakan terbatas pada JaMeja POS.",
};

export default function SupervisorAuthorizePage() {
  return (
    <AuthSplitLayout footerLeft="Butuh Bantuan? Panggil Manager">
      <Suspense
        fallback={
          <div className="flex h-64 w-full items-center justify-center text-xs text-muted-foreground">
            Memuat otorisasi...
          </div>
        }
      >
        <ForbiddenView />
      </Suspense>
    </AuthSplitLayout>
  );
}
