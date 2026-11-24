import { Suspense } from "react";
import type { Metadata } from "next";

import { AuthSplitLayout } from "@/features/auth/components/auth-split-layout";
import { LupaPasswordView } from "@/features/auth/components/lupa-password-view";

export const metadata: Metadata = {
  title: "Pemulihan Akses Akun",
  description: "Pilih metode pemulihan akses akun staf JaMeja POS melalui supervisor atau email.",
};

export default function LupaPasswordPage() {
  return (
    <AuthSplitLayout>
      <Suspense
        fallback={
          <div className="flex h-64 w-full items-center justify-center text-xs text-muted-foreground">
            Memuat pemulihan akun...
          </div>
        }
      >
        <LupaPasswordView />
      </Suspense>
    </AuthSplitLayout>
  );
}
