import { Suspense } from "react";
import type { Metadata } from "next";

import { AuthSplitLayout } from "@/features/auth/components/auth-split-layout";
import { PinView } from "@/features/auth/components/pin-view";

export const metadata: Metadata = {
  title: "Masuk POS dengan PIN",
  description: "Masukkan PIN staf untuk membuka sesi operasional pada sistem JaMeja POS.",
};

export default function PinPage() {
  return (
    <AuthSplitLayout>
      <Suspense
        fallback={
          <div className="flex h-64 w-full items-center justify-center text-xs text-muted-foreground">
            Memuat numpad PIN...
          </div>
        }
      >
        <PinView />
      </Suspense>
    </AuthSplitLayout>
  );
}
