import { Suspense } from "react";
import type { Metadata } from "next";

import { AuthSplitLayout } from "@/features/auth/components/auth-split-layout";
import { GantiPasswordView } from "@/features/auth/components/ganti-password-view";

export const metadata: Metadata = {
  title: "Pembaruan Kata Sandi",
  description: "Perbarui kata sandi sementara staf sebelum membuka sesi transaksi JaMeja POS.",
};

export default function GantiPasswordPage() {
  return (
    <AuthSplitLayout>
      <Suspense
        fallback={
          <div className="flex h-64 w-full items-center justify-center text-xs text-muted-foreground">
            Memuat formulir...
          </div>
        }
      >
        <GantiPasswordView />
      </Suspense>
    </AuthSplitLayout>
  );
}
