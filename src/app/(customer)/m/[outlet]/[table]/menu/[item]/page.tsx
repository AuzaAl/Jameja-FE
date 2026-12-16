"use client";

import { use } from "react";

import { ItemDetailView } from "@/features/customer/components/item-detail-view";
import { QrBoundView } from "@/features/customer/components/qr-route-page-bridge";

interface CanonicalItemDetailPageProps {
  params: Promise<{ item: string }>;
}

export default function CanonicalItemDetailPage({ params }: CanonicalItemDetailPageProps) {
  const { item } = use(params);
  return <QrBoundView Component={ItemDetailView} extraProps={{ itemSlug: item }} />;
}
