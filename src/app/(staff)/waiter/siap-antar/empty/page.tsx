import { Suspense } from "react";
import type { Metadata } from "next";
import { WaiterSiapAntarView } from "@/features/waiter/components/waiter-siap-antar-view";

export const metadata: Metadata = {
  title: "Siap Antar · JaMeja",
  description: "Tidak ada antrean hidangan siap antar",
};

export default function WaiterSiapAntarEmptyPage() {
  return (
    <Suspense>
      <WaiterSiapAntarView empty />
    </Suspense>
  );
}
