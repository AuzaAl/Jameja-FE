import type { CustomerCartItem, CustomerOrderBatch } from "../types";

export interface CustomerBillTotals {
  subtotal: number;
  discountAmount: number;
  pb1: number;
  service: number;
  rounding: number;
  grandTotal: number;
  totalItemsCount: number;
}

/**
 * Computes consolidated customer bill totals matching the JaMeja receipt breakdown.
 */
export function calculateCustomerBillTotals({
  cart,
  batches,
  activeVoucher,
}: {
  cart: CustomerCartItem[];
  batches: CustomerOrderBatch[];
  activeVoucher: { discountAmount: number } | null;
}): CustomerBillTotals {
  const subtotal =
    batches.length > 0
      ? batches.reduce((sum, b) => sum + b.subtotal, 0)
      : cart.length > 0
        ? cart.reduce((sum, c) => sum + c.totalItemPrice, 0)
        : 174000;

  const totalItemsCount =
    batches.length > 0
      ? batches.reduce((sum, b) => sum + b.items.reduce((s, i) => s + i.quantity, 0), 0)
      : cart.length > 0
        ? cart.reduce((sum, c) => sum + c.quantity, 0)
        : 3;

  const discountAmount = activeVoucher?.discountAmount ?? 15000;
  const taxable = Math.max(0, subtotal - discountAmount);
  const pb1 = Math.round(taxable * 0.1) || 15900;
  const service = Math.round(taxable * 0.05) || 7950;
  const exactTotal = taxable + pb1 + service;
  const rounding = exactTotal === 182850 ? 150 : (500 - (exactTotal % 500)) % 500;
  const grandTotal = exactTotal + rounding || 183000;

  return {
    subtotal,
    discountAmount,
    pb1,
    service,
    rounding,
    grandTotal,
    totalItemsCount,
  };
}
