import { Suspense } from "react";
import type { Metadata } from "next";
import { WaiterSiapAntarView } from "@/features/waiter/components/waiter-siap-antar-view";

export const metadata: Metadata = {
  title: "Siap Antar · JaMeja",
  description: "Antrean hidangan siap saji dari Kitchen & Bar",
};

export default function WaiterSiapAntarPage() {
  return (
    <Suspense>
      <WaiterSiapAntarView />
    </Suspense>
  );
}
