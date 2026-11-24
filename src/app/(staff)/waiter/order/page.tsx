import { Suspense } from "react";
import type { Metadata } from "next";
import { WaiterOrderView } from "@/features/waiter/components/waiter-order-view";

export const metadata: Metadata = {
  title: "Bantu Order Waiter · JaMeja",
  description: "Input pesanan cepat untuk meja tamu oleh pelayan",
};

export default function WaiterOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-[#F8F8FA] text-xs text-[#71717A]">
          Memuat bantu order...
        </div>
      }
    >
      <WaiterOrderView />
    </Suspense>
  );
}
