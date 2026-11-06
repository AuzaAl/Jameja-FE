"use client";

import { useParams } from "next/navigation";
import { OrderBuilderView } from "@/features/pos/components/order-builder-view";

export default function PosOrderTambahItemPage() {
  const params = useParams();
  const id = typeof params?.id === "string" ? params.id : "t-04";

  return (
    <OrderBuilderView initialTableId={id} initialMode="Dine In" isAddingToExistingOrder={true} />
  );
}
