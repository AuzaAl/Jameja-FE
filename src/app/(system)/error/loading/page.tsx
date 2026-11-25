import type { Metadata } from "next";

import { ErrorLoadingView } from "@/components/error/error-loading-view";

export const metadata: Metadata = {
  title: "Menyinkronkan Data",
  description: "Menyiapkan menu, status meja, dan sesi aktif JaMeja.",
};

export default function ErrorLoadingPage() {
  return <ErrorLoadingView />;
}
