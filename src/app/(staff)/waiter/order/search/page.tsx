import { Suspense } from "react";
import type { Metadata } from "next";
import { WaiterOrderSearchView } from "@/features/waiter/components/waiter-order-search-view";

export const metadata: Metadata = {
  title: "Cari Menu Waiter · JaMeja",
  description: "Pencarian cepat katalog menu untuk input pesanan meja",
};

export default function WaiterOrderSearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-[#F8F8FA] text-xs text-[#71717A]">
          Memuat pencarian menu...
        </div>
      }
    >
      <WaiterOrderSearchView />
    </Suspense>
  );
}
