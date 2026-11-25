import type { Metadata } from "next";

import { Error403DesktopView } from "@/components/error/error-403-desktop-view";

export const metadata: Metadata = {
  title: "403 - Akses Ditolak",
  description: "Akun Anda tidak memiliki izin untuk membuka halaman ini.",
};

export default function Error403Page() {
  return <Error403DesktopView />;
}
