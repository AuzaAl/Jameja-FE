"use client";

import type { Route } from "next";
import { useRouter, useSearchParams } from "next/navigation";

import { ItemDetailView } from "@/features/customer/components/item-detail-view";
import { CustomModifierDrawer } from "@/features/customer/components/custom-modifier-drawer";
import { MOCK_CUSTOMER_MENU } from "@/features/customer/data/mock-menu";

export interface CustomModifierViewProps {
  tableId: string;
}

export function CustomModifierView({ tableId }: CustomModifierViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const itemSlug = searchParams.get("item") || "butter-chicken";
  const qtyParam = Math.max(1, parseInt(searchParams.get("qty") || "1", 10));
  const sizeParam = searchParams.get("size") || "size-medium";

  const menuItem = MOCK_CUSTOMER_MENU.find((m) => m.slug === itemSlug) || MOCK_CUSTOMER_MENU[0];

  const handleClose = () => {
    router.push(`/qr/${tableId}/menu/${itemSlug}` as Route);
  };

  return (
    <>
      <ItemDetailView tableId={tableId} itemSlug={itemSlug} />
      <CustomModifierDrawer
        tableParam={tableId}
        isOpen={true}
        onClose={handleClose}
        menuItem={menuItem}
        quantity={qtyParam}
        sizeId={sizeParam}
      />
    </>
  );
}
