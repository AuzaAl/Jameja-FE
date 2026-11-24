import { Suspense } from "react";
import type { Metadata } from "next";
import { PosMintaBillView } from "@/features/pos/components/pos-minta-bill-view";

export const metadata: Metadata = {
  title: "Inbox Permintaan & Bill | JaMeja POS",
  description: "Pantau permintaan bill, panggilan pelayan, dan pesanan siap saji di JaMeja POS.",
};

export default function InboxMintaBillPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-background text-xs text-muted-foreground">
          Memuat Inbox Permintaan...
        </div>
      }
    >
      <PosMintaBillView />
    </Suspense>
  );
}
