import { Suspense } from "react";
import type { Metadata } from "next";
import { WaiterPanggilanView } from "@/features/waiter/components/waiter-panggilan-view";

export const metadata: Metadata = {
  title: "Panggilan Tamu · JaMeja",
  description: "Daftar permintaan dan panggilan tamu dari meja",
};

export default function WaiterPanggilanPage() {
  return (
    <Suspense>
      <WaiterPanggilanView />
    </Suspense>
  );
}
