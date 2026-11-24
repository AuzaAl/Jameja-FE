import { Suspense } from "react";
import type { Metadata } from "next";

import { AuthSplitLayout } from "@/features/auth/components/auth-split-layout";
import { BukaShiftView } from "@/features/auth/components/buka-shift-view";

export const metadata: Metadata = {
  title: "Buka Shift & Modal Kasir",
  description: "Hitung dan masukkan modal awal kasir sebelum memulai sesi operasional JaMeja POS.",
};

export default function BukaShiftPage() {
  return (
    <AuthSplitLayout>
      <Suspense
        fallback={
          <div className="flex h-64 w-full items-center justify-center text-xs text-muted-foreground">
            Memuat formulir shift...
          </div>
        }
      >
        <BukaShiftView />
      </Suspense>
    </AuthSplitLayout>
  );
}
