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
  NEW: "border-0 border-specular-status [--specular-color:#3B82F6] bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
  PREPARING:
    "border-0 border-specular-status [--specular-color:#F59E0B] bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  READY:
    "border-0 border-specular-status [--specular-color:#10B981] bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  SERVED:
    "border-0 border-specular-status [--specular-color:#A3A3A3] bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200",
  CANCELLED:
    "border-0 border-specular-status [--specular-color:#F43F5E] bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
};

const paymentTone: Record<PaymentStatus, string> = {
  UNPAID:
    "border-0 border-specular-status [--specular-color:#A3A3A3] bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200",
  PAYMENT_PENDING:
    "border-0 border-specular-status [--specular-color:#F59E0B] bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  PAID: "border-0 border-specular-status [--specular-color:#10B981] bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  PAYMENT_FAILED:
    "border-0 border-specular-status [--specular-color:#F43F5E] bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
};

const tableTone: Record<TableStatus, string> = {
  AVAILABLE:
    "border-0 border-specular-status [--specular-color:#A3A3A3] bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200",
  OCCUPIED:
    "border-0 border-specular-status [--specular-color:#3B82F6] bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
  ORDERING:
    "border-0 border-specular-status [--specular-color:#6366F1] bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200",
  PREPARING:
    "border-0 border-specular-status [--specular-color:#F59E0B] bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  READY:
    "border-0 border-specular-status [--specular-color:#10B981] bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  PAYMENT:
    "border-0 border-specular-status [--specular-color:#8B5CF6] bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200",
  CLEANING:
    "border-0 border-specular-status [--specular-color:#06B6D4] bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-200",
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
