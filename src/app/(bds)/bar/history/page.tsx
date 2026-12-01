import type { Metadata } from "next";
import { BdsHistoryClient } from "@/features/bds/components/bds-history-client";

export const metadata: Metadata = {
  title: "BDS Riwayat Selesai · JaMeja",
  description: "Arsip tiket pesanan minuman bar yang telah selesai diserahkan.",
};

export default function BdsHistoryPage() {
  return <BdsHistoryClient />;
}
