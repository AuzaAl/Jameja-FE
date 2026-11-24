import type { Metadata } from "next";

import { NotificationsView } from "@/features/customer/components/notifications-view";

export const metadata: Metadata = {
  title: "Notifikasi",
  description: "Pembaruan status pesanan dan layanan meja.",
};

export default async function NotificationsPage({ params }: PageProps<"/qr/[meja]/notifications">) {
  const { meja } = await params;

  return <NotificationsView tableId={meja || "T-4"} />;
}
