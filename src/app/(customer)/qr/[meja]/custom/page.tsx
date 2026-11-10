"use client";

import { Suspense } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import type { Route } from "next";

import ItemDetailPage from "../menu/[item]/page";
import { CustomModifierDrawer } from "@/features/customer/components/custom-modifier-drawer";
import { MOCK_CUSTOMER_MENU } from "@/features/customer/data/mock-menu";

function CustomPageInner() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();

  const tableParam = (params?.meja as string) || "T-4";
  const itemSlug = searchParams.get("item") || "butter-chicken";
  const qtyParam = Math.max(1, parseInt(searchParams.get("qty") || "1", 10));
  const sizeParam = searchParams.get("size") || "size-medium";

  const menuItem = MOCK_CUSTOMER_MENU.find((m) => m.slug === itemSlug) || MOCK_CUSTOMER_MENU[0];

  const handleClose = () => {
    router.push(`/qr/${tableParam}/menu/${itemSlug}` as Route);
  };

  return (
    <>
      <ItemDetailPage />
      <CustomModifierDrawer
        tableParam={tableParam}
        isOpen={true}
        onClose={handleClose}
        menuItem={menuItem}
        quantity={qtyParam}
        sizeId={sizeParam}
      />
    </>
  );
}

export default function CustomModifierPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-white" />}>
      <CustomPageInner />
    </Suspense>
  );
}
