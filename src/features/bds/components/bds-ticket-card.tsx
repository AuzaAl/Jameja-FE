"use client";

import { DisplayTicketCard } from "@/features/display/components/display-ticket-card";
import type { BdsOrder } from "../types";
import { useBds } from "../bds-context";

interface BdsTicketCardProps {
  order: BdsOrder;
}

export function BdsTicketCard({ order }: BdsTicketCardProps) {
  const { startPreparing, markReady, markServed } = useBds();

  const handleAction = () => {
    if (order.status === "new") {
      startPreparing(order.id);
    } else if (order.status === "preparing") {
      markReady(order.id);
    } else if (order.status === "ready") {
      markServed(order.id);
    }
  };

  const actionLabel =
    order.status === "new"
      ? "Mulai Racik"
      : order.status === "preparing"
        ? "Tandai Siap"
        : "Serahkan";

  return (
    <DisplayTicketCard
      orderNumber={order.orderNumber}
      source={order.source}
      status={order.status}
      elapsedSeconds={order.elapsedSeconds}
      isLate={order.isLate}
      items={order.items}
      actionLabel={actionLabel}
      onAction={handleAction}
    />
  );
}
