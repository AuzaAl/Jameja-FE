import { Suspense } from "react";
import type { Metadata } from "next";
import { WaiterOrderSearchEmptyView } from "@/features/waiter/components/waiter-order-search-empty-view";

export const metadata: Metadata = {
  title: "Pencarian Menu · JaMeja",
  description: "Riwayat pencarian cepat menu untuk pelayan",
};

export default function WaiterOrderSearchEmptyPage() {
  return (
    <Suspense>
      <WaiterOrderSearchEmptyView />
    </Suspense>
  );
}
