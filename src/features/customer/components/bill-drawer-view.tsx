"use client";

import { useState } from "react";
import type { Route } from "next";
import { useRouter } from "next/navigation";

import { BillView } from "@/features/customer/components/bill-view";
import { PaymentDrawer } from "@/features/customer/components/payment-drawer";

export interface BillDrawerViewProps {
  tableId: string;
}

export function BillDrawerView({ tableId }: BillDrawerViewProps) {
  const router = useRouter();
  const [selectedChannelId, setSelectedChannelId] = useState("channel-qris");

  const handleClose = () => {
    router.push(`/qr/${tableId}/bill` as Route);
  };

  return (
    <>
      <BillView tableId={tableId} />
      <PaymentDrawer
        tableParam={tableId}
        isOpen={true}
        onClose={handleClose}
        selectedChannelId={selectedChannelId}
        onSelectChannel={setSelectedChannelId}
      />
    </>
  );
}
