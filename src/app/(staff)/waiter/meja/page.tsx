import { Suspense } from "react";
import type { Metadata } from "next";
import { WaiterMejaView } from "@/features/waiter/components/waiter-meja-view";

export const metadata: Metadata = {
  title: "Denah Meja Waiter · JaMeja",
  description: "Pantau status meja, buka meja baru, dan akses tagihan tamu",
};

export default function WaiterMejaPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-[#F8F8FA] text-xs text-[#71717A]">
          Memuat denah meja...
        </div>
      }
    >
      <WaiterMejaView />
    </Suspense>
  );
}
