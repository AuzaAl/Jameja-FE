import { Suspense } from "react";
import type { Metadata } from "next";

import { AuthSplitLayout } from "@/features/auth/components/auth-split-layout";
import { TutupShiftView } from "@/features/auth/components/tutup-shift-view";

export const metadata: Metadata = {
  title: "Rekonsiliasi & Tutup Shift",
  description: "Verifikasi ringkasan penjualan dan hitung fisik kas laci sebelum menutup shift.",
};

export default function TutupShiftPage() {
  return (
    <AuthSplitLayout>
      <Suspense
        fallback={
          <div className="flex h-64 w-full items-center justify-center text-xs text-muted-foreground">
            Memuat ringkasan shift...
          </div>
        }
      >
        <TutupShiftView />
      </Suspense>
    </AuthSplitLayout>
  );
}
