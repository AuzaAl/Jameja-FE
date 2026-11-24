import { Suspense } from "react";
import type { Metadata } from "next";
import { PosShiftView } from "@/features/pos/components/pos-shift-view";

export const metadata: Metadata = {
  title: "Tutup Shift & Rekonsiliasi Kas | JaMeja POS",
  description: "Rekonsiliasi kas laci, cetak X-Report, dan tutup shift Z-Report kasir JaMeja POS.",
};

export default function PosTutupShiftPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full items-center justify-center bg-white text-xs text-zinc-500">
          Memuat Tutup Shift...
        </div>
      }
    >
      <PosShiftView />
    </Suspense>
  );
}
