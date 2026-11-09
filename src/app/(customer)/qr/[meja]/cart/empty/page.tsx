"use client";

import { useParams } from "next/navigation";
import { EmptyCartView } from "@/features/customer/components/empty-cart-view";

export default function TableEmptyCartPage() {
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-04";

  return <EmptyCartView tableParam={tableParam} />;
}
