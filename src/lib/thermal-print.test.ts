import { describe, expect, it } from "vitest";
import { buildThermalReceiptHtml } from "./thermal-print";

describe("thermal receipt html formatter", () => {
  const baseOrder = {
    id: 11,
    code: "ORD-011",
    created_at: "2026-12-01T10:00:00Z",
    table: { id: 4, code: "T-04", name: "Meja 4" },
    cashier: { id: 2, name: "Ana" },
    subtotal: 100000,
    discount_amount: 0,
    service_charge_percent: 5,
    service_charge_amount: 5000,
    tax_percent: 10,
    tax_amount: 10500,
    rounding_amount: 0,
    total_amount: 115500,
  };

  it("renders unpaid guest check watermark and escapes special HTML characters", () => {
    const html = buildThermalReceiptHtml({
      ticket_id: "t-1",
      type: "guest_check",
      printer: { type: "ESC_POS", width: "58mm", font_a: "DEFAULT" },
      order: baseOrder,
      payment: null,
      items: [
        {
          id: 1,
          menu_name: "Curry <Special>",
          unit_price: 100000,
          quantity: 1,
          line_total: 100000,
          notes: "Pedas & <panas>",
        },
      ],
      generated_at: "2026-12-01T10:01:00Z",
    });

    expect(html).toContain("BUKAN BUKTI PEMBAYARAN SAH");
    expect(html).toContain("width: 58mm");
    expect(html).toContain("Curry &lt;Special&gt;");
    expect(html).toContain("Pedas &amp; &lt;panas&gt;");
  });

  it("renders official paid receipt without guest-check watermark using 80mm layout", () => {
    const html = buildThermalReceiptHtml({
      ticket_id: "t-2",
      type: "receipt",
      printer: { type: "ESC_POS", width: "80mm", font_a: "DEFAULT" },
      order: baseOrder,
      payment: {
        id: 8,
        method: "qris",
        status_label: "Lunas",
        amount: 115500,
        paid_at: "2026-12-01T10:05:00Z",
      },
      items: [
        {
          id: 1,
          menu_name: "Butter Chicken",
          unit_price: 100000,
          quantity: 1,
          line_total: 100000,
          notes: null,
        },
      ],
      generated_at: "2026-12-01T10:05:01Z",
    });

    expect(html).toContain("STRUK PEMBAYARAN RESMI");
    expect(html).not.toContain("BUKAN BUKTI PEMBAYARAN SAH");
    expect(html).toContain("width: 80mm");
    expect(html).toContain("Bayar (QRIS)");
  });
});
