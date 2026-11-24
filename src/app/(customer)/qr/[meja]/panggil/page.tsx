import type { Metadata } from "next";

import { CallWaiterView } from "@/features/customer/components/call-waiter-view";

export const metadata: Metadata = {
  title: "Panggil Pelayan",
  description: "Panggil staf pelayan ke meja Anda.",
};

export default async function CallWaiterPage({ params }: PageProps<"/qr/[meja]/panggil">) {
  const { meja } = await params;

  return <CallWaiterView tableId={meja || "T-4"} />;
}
