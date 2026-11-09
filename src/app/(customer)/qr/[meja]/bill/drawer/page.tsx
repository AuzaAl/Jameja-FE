"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import type { Route } from "next";

import BillPage from "../page";
import { PaymentDrawer } from "@/features/customer/components/payment-drawer";

export default function BillDrawerPage() {
  const router = useRouter();
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-4";

  const [selectedChannelId, setSelectedChannelId] = useState("channel-qris");

  const handleClose = () => {
    // Navigate back to Frame 6 Bill (destination: 17179879510)
    router.push(`/qr/${tableParam}/bill` as Route);
  };

  return (
    <>
      {/* Background underlay Bill Screen */}
      <BillPage />

      {/* 6b / 6c Drawer Active Overlay */}
      <PaymentDrawer
        tableParam={tableParam}
        isOpen={true}
        onClose={handleClose}
        selectedChannelId={selectedChannelId}
        onSelectChannel={setSelectedChannelId}
      />
    </>
  );
}
