import type { Metadata } from "next";
import { PosCancelOrderView } from "@/features/pos/components/pos-cancel-order-view";

export const metadata: Metadata = {
  title: "Batalkan Order | JaMeja POS",
  description: "Pembatalan pesanan meja dengan alasan tercatat dan otorisasi PIN supervisor.",
};

interface PosOrderBatalkanPageProps {
  params: Promise<{ id: string }>;
}

export default async function PosOrderBatalkanPage({ params }: PosOrderBatalkanPageProps) {
  const { id } = await params;
  return <PosCancelOrderView orderId={id} />;
}
