import { describe, expect, it } from "vitest";

import type { OrderDto } from "@/features/pos/api";
import { inferPaymentLabel } from "./api";

function makeOrder(overrides: Partial<OrderDto> = {}): OrderDto {
  return {
    id: 1,
    code: "ORD-001",
    status: "served",
    payment_status: "paid",
    subtotal: 50_000,
    discount_amount: 0,
    service_charge_amount: 0,
    tax_amount: 0,
    total_amount: 50_000,
    paid_amount: 50_000,
    remaining_amount: 0,
    ...overrides,
  } as OrderDto;
}

describe("inferPaymentLabel", () => {
  it("returns Belum Bayar when order is not paid", () => {
    expect(inferPaymentLabel(makeOrder({ payment_status: "unpaid" }))).toBe("Belum Bayar");
  });

  it("maps known methods accurately including ewallet", () => {
    expect(inferPaymentLabel(makeOrder({ primary_payment_method: "cash" }))).toBe("Tunai");
    expect(inferPaymentLabel(makeOrder({ primary_payment_method: "qris" }))).toBe("QRIS");
    expect(inferPaymentLabel(makeOrder({ primary_payment_method: "ewallet" }))).toBe("E-Wallet");
    expect(inferPaymentLabel(makeOrder({ primary_payment_method: "card" }))).toBe("Kartu Debit");
  });

  it("falls back to Lainnya instead of QRIS for unknown methods", () => {
    expect(
      inferPaymentLabel(
        makeOrder({ primary_payment_method: "other", primary_payment_method_label: "Voucher" }),
      ),
    ).toBe("Lainnya");
  });
});
