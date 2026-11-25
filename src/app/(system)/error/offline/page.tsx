import type { Metadata } from "next";

import { ErrorOfflineView } from "@/components/error/error-offline-view";

export const metadata: Metadata = {
  title: "Koneksi Terputus",
  description: "Perangkat sedang offline. Periksa koneksi jaringan Anda.",
};

export default function ErrorOfflinePage() {
  return <ErrorOfflineView />;
}
