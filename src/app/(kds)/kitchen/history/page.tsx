import type { Metadata } from "next";
import { KdsHistoryClient } from "@/features/kds/components/kds-history-client";

export const metadata: Metadata = {
  title: "KDS Riwayat Selesai · JaMeja",
  description: "Arsip tiket pesanan dapur yang telah selesai disajikan.",
};

export default function KdsHistoryPage() {
  return <KdsHistoryClient />;
}
