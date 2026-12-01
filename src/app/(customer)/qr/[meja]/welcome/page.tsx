import type { Metadata } from "next";
import { WelcomeView } from "@/features/customer/components/welcome-view";

export const metadata: Metadata = {
  title: "Selamat Datang · JaMeja QR Order",
  description: "Konfirmasi meja dan jumlah tamu sebelum melihat menu.",
};

interface QrWelcomePageProps {
  params: Promise<{ meja: string }>;
}

export default async function QrWelcomePage({ params }: QrWelcomePageProps) {
  const { meja } = await params;
  return <WelcomeView tableId={decodeURIComponent(meja)} />;
}
