import type { Metadata } from "next";

import { Error404ResponsiveView } from "@/components/error/error-404-responsive-view";

export const metadata: Metadata = {
  title: "404 - Halaman Tidak Ditemukan",
  description: "Halaman atau QR meja yang Anda cari tidak tersedia.",
};

export default function Error404Page() {
  return <Error404ResponsiveView />;
}
