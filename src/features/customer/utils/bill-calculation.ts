import type { QrSettingsDto } from "../api";
import type { ActiveVoucher } from "../store/customer-store";
import type { CustomerCartItem, CustomerOrderBatch } from "../types";

export interface CustomerBillCalculationInput {
  cart: CustomerCartItem[];
  batches: CustomerOrderBatch[];
  activeVoucher: ActiveVoucher | null;
  settings?: QrSettingsDto | null;
}

export interface CustomerBillTotals {
  subtotal: number;
  totalItemsCount: number;
  discountAmount: number;
  servicePercent: number;
  service: number;
  taxPercent: number;
  pb1: number;
  rounding: number;
  grandTotal: number;
}

function roundToIncrement(amount: number, increment: number): number {
  if (increment <= 0) return Math.max(0, amount);
  return Math.max(0, Math.round(amount / increment) * increment);
}

/**
 * Calculates customer bill totals purely from live cart/batches and outlet settings
 * (zero hardcoded dummy totals or fake 10%/5% defaults).
 */
export function calculateCustomerBillTotals({
  cart,
  batches,
  activeVoucher,
  settings,
}: CustomerBillCalculationInput): CustomerBillTotals {
  const batchesSubtotal = batches.reduce((acc, b) => acc + b.subtotal, 0);
  const cartSubtotal = cart.reduce((acc, c) => acc + c.totalItemPrice, 0);
  const subtotal = batchesSubtotal > 0 ? batchesSubtotal : cartSubtotal;

  const batchesQty = batches.reduce(
    (acc, b) => acc + b.items.reduce((sum, item) => sum + item.quantity, 0),
    0,
  );
  const cartQty = cart.reduce((acc, c) => acc + c.quantity, 0);
  const totalItemsCount = batchesQty > 0 ? batchesQty : cartQty;

  const discountAmount = Math.min(subtotal, Math.max(0, activeVoucher?.discountAmount ?? 0));
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);

  const servicePercent = Number(settings?.service_charge_percent ?? 0);
  const taxPercent = Number(settings?.tax_percent ?? 0);
  const roundingIncrement = Number(settings?.rounding_increment ?? 0);

  const service = servicePercent > 0 ? Math.round((discountedSubtotal * servicePercent) / 100) : 0;
  const taxableAmount = discountedSubtotal + service;
  const pb1 = taxPercent > 0 ? Math.round((taxableAmount * taxPercent) / 100) : 0;

  const beforeRounding = taxableAmount + pb1;
  const grandTotal = roundToIncrement(beforeRounding, roundingIncrement);
  const rounding = grandTotal - beforeRounding;

  return {
    subtotal,
    totalItemsCount,
    discountAmount,
    servicePercent,
    service,
    taxPercent,
    pb1,
    rounding,
    grandTotal,
  };
}
