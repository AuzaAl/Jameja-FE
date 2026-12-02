import { describe, expect, it } from "vitest";
import type { OrderDto } from "@/features/pos/api";
import { mapOrderDtoToDisplayTicket } from "./use-station-board";

describe("display station board mapper", () => {
  const sampleOrder: OrderDto = {
    id: 42,
    outlet_id: 1,
    dining_table_id: 3,
    dining_table: { id: 3, code: "T-03", status: "processing" },
    table_group_id: null,
    code: "ORD-042",
    status: "preparing",
    payment_status: "unpaid",
    subtotal: 95000,
    discount_amount: 0,
    service_charge_percent: 5,
    service_charge_amount: 4750,
    tax_percent: 10,
    tax_amount: 9975,
    rounding_increment: 100,
    rounding_amount: 25,
    total_amount: 109750,
    paid_amount: 0,
    remaining_amount: 109750,
    items: [
      {
        id: 1,
        menu_id: 11,
        menu_name: "Chicken Biryani",
        unit_price: 65000,
        quantity: 1,
        line_total: 65000,
        station: "kitchen",
        status: "preparing",
        notes: "Pedas sedang",
        voided_at: null,
      },
      {
        id: 2,
        menu_id: 22,
        menu_name: "Mango Lassi",
        unit_price: 30000,
        quantity: 1,
        line_total: 30000,
        station: "bar",
        status: "preparing",
        voided_at: null,
      },
    ],
    created_at: "2026-12-01T07:00:00Z",
    updated_at: "2026-12-01T07:02:00Z",
  };

  it("filters items by station cleanly for kitchen vs bar", () => {
    const nowMs = new Date("2026-12-01T07:12:00Z").getTime();

    const kds = mapOrderDtoToDisplayTicket(sampleOrder, "kitchen", "Hot Line", nowMs, 600);
    const bds = mapOrderDtoToDisplayTicket(sampleOrder, "bar", "Bar", nowMs, 300);

    expect(kds?.items).toEqual([{ name: "Chicken Biryani", qty: 1, modifier: "Pedas sedang" }]);
    expect(kds?.elapsedSeconds).toBe(720);
    expect(kds?.isLate).toBe(true);
    expect(kds?.source).toBe("Meja T-03 · Dine-in");

    expect(bds?.items).toEqual([{ name: "Mango Lassi", qty: 1, modifier: undefined }]);
    expect(bds?.station).toBe("Bar");
    expect(bds?.isLate).toBe(true);
  });

  it("returns null when an order has no active items for the station", () => {
    const barOnly: OrderDto = {
      ...sampleOrder,
      items: sampleOrder.items?.filter((item) => item.station === "bar"),
    };

    expect(mapOrderDtoToDisplayTicket(barOnly, "kitchen", "Hot Line", Date.now(), 600)).toBeNull();
  });

  it("derives independent station status from item statuses on mixed orders", () => {
    const mixedOrder: OrderDto = {
      ...sampleOrder,
      status: "preparing",
      items: [
        {
          ...sampleOrder.items![0]!,
          station: "kitchen",
          status: "ready",
        },
        {
          ...sampleOrder.items![1]!,
          station: "bar",
          status: "new",
        },
      ],
    };

    const kds = mapOrderDtoToDisplayTicket(mixedOrder, "kitchen", "Hot Line", Date.now(), 600);
    const bds = mapOrderDtoToDisplayTicket(mixedOrder, "bar", "Bar", Date.now(), 300);

    expect(kds?.status).toBe("ready");
    expect(bds?.status).toBe("new");
  });
});
