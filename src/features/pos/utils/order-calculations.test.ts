import { describe, expect, it } from "vitest";

import type { OrderItem } from "../types";
import { computeOrderTotals } from "./order-calculations";

describe("computeOrderTotals", () => {
  const sampleItems: OrderItem[] = [
    {
      id: "1",
      name: "Nasi Goreng",
      category: "food",
      price: 30_000,
      qty: 2,
      thumbnail: "",
      status: "PENDING",
    },
  ];

  it("defaults service charge and tax to 0% when omitted", () => {
    const totals = computeOrderTotals({
      items: sampleItems,
      discountPercent: 0,
      fulfilment: "Dine In",
    });

    expect(totals.subtotal).toBe(60_000);
    expect(totals.serviceCharge).toBe(0);
    expect(totals.tax).toBe(0);
    expect(totals.totalDue).toBe(60_000);
  });

  it("applies configured dine-in service charge and tax percentages", () => {
    const totals = computeOrderTotals({
      items: sampleItems,
      discountPercent: 10,
      fulfilment: "Dine In",
      serviceChargePercent: 5,
      taxPercent: 10,
    });

    // subtotal 60_000 - 10% (6_000) = 54_000; service 5% = 2_700; taxable = 56_700; tax 10% = 5_670
    expect(totals.discountAmount).toBe(6_000);
    expect(totals.serviceCharge).toBe(2_700);
    expect(totals.tax).toBe(5_670);
    expect(totals.totalDue).toBe(62_370);
  });
});
