import type { Metadata } from "next";

import { ItemDetailView } from "@/features/customer/components/item-detail-view";

export const metadata: Metadata = {
  title: "Detail Hidangan",
  description: "Pilih ukuran porsi, catatan, dan modifier hidangan.",
};

export default async function ItemDetailPage({ params }: PageProps<"/qr/[meja]/menu/[item]">) {
  const { meja, item } = await params;

  return <ItemDetailView tableId={meja || "T-04"} itemSlug={item || "butter-chicken"} />;
}
