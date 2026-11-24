import type { Metadata } from "next";

import { WaiterFeedbackView } from "@/features/customer/components/waiter-feedback-view";

export const metadata: Metadata = {
  title: "Panggil Pelayan",
  description: "Pelayan sedang menuju meja Anda.",
};

export default async function WaiterFeedbackPage({
  params,
}: PageProps<"/qr/[meja]/panggil/feedback">) {
  const { meja } = await params;

  return <WaiterFeedbackView tableId={meja || "T-4"} />;
}
