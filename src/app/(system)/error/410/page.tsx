import type { Metadata } from "next";

import { Error410MobileQrView } from "@/components/error/error-410-mobile-qr-view";

export const metadata: Metadata = {
  title: "410 - Sesi Meja Ditutup",
  description: "Sesi meja sudah ditutup atau kode QR telah kedaluwarsa.",
};

export default function Error410Page() {
  return <Error410MobileQrView />;
}
