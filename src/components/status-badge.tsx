import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  ORDER_STATUS_LABEL,
  PAYMENT_STATUS_LABEL,
  TABLE_STATUS_LABEL,
  type OrderStatus,
  type PaymentStatus,
  type TableStatus,
} from "@/lib/constants";

/**
 * Shared status badges (task [03.4]).
 *
 * One source of truth for the label + colour of every status so the customer,
 * cashier, waiter and kitchen screens never disagree. Colours are expressed
 * with Tailwind utilities (not raw hex) so dark mode works for free.
 */

const orderTone: Record<OrderStatus, string> = {
  NEW: "border-transparent bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
  PREPARING: "border-transparent bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  READY:
    "border-transparent bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  SERVED:
    "border-transparent bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200",
  CANCELLED: "border-transparent bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
};

const paymentTone: Record<PaymentStatus, string> = {
  UNPAID:
    "border-transparent bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200",
  PAYMENT_PENDING:
    "border-transparent bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  PAID: "border-transparent bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  PAYMENT_FAILED: "border-transparent bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
};

const tableTone: Record<TableStatus, string> = {
  AVAILABLE:
    "border-transparent bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200",
  OCCUPIED: "border-transparent bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
  ORDERING:
    "border-transparent bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200",
  PREPARING: "border-transparent bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  READY:
    "border-transparent bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  PAYMENT:
    "border-transparent bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200",
  CLEANING: "border-transparent bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-200",
};

export function OrderStatusBadge({
  status,
  className,
}: {
  status: OrderStatus;
  className?: string;
}) {
  return <Badge className={cn(orderTone[status], className)}>{ORDER_STATUS_LABEL[status]}</Badge>;
}

export function PaymentStatusBadge({
  status,
  className,
}: {
  status: PaymentStatus;
  className?: string;
}) {
  return (
    <Badge className={cn(paymentTone[status], className)}>{PAYMENT_STATUS_LABEL[status]}</Badge>
  );
}

export function TableStatusBadge({
  status,
  className,
}: {
  status: TableStatus;
  className?: string;
}) {
  return <Badge className={cn(tableTone[status], className)}>{TABLE_STATUS_LABEL[status]}</Badge>;
}
