"use client";

import { DisplayTicketCard } from "@/features/display/components/display-ticket-card";
import type { KdsOrder } from "../types";

interface KdsTicketCardProps {
  order: KdsOrder;
  onAction: () => void;
  actionText: string;
  actionDisabled?: boolean;
}

export function KdsTicketCard({
  order,
  onAction,
  actionText,
  actionDisabled = false,
}: KdsTicketCardProps) {
  return (
    <DisplayTicketCard
      orderNumber={order.orderNumber}
      source={order.source}
      status={order.status}
      elapsedSeconds={order.elapsedSeconds}
      isLate={order.isLate}
      items={order.items}
      actionLabel={actionText.replace(/\s*>>$/, "")}
      actionDisabled={actionDisabled}
      onAction={onAction}
    />
  );
}
