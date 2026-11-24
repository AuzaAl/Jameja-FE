import { Suspense } from "react";
import type { Metadata } from "next";
import { WaiterPanggilanView } from "@/features/waiter/components/waiter-panggilan-view";

export const metadata: Metadata = {
  title: "Panggilan Tamu · JaMeja",
  description: "Tidak ada panggilan tamu aktif",
};

export default function WaiterPanggilanEmptyPage() {
  return (
    <Suspense>
      <WaiterPanggilanView empty />
    </Suspense>
  );
}
