import { describe, expect, it } from "vitest";
import {
  formatShortPriceIdr,
  mapDiningTableToWaiterCard,
  mapOrdersToWaiterReadyTickets,
  mapServiceRequestsToWaiterCalls,
} from "./api";

describe("waiter api mappers", () => {
  it("formats short IDR prices and prioritizes calling/ready table states", () => {
    expect(formatShortPriceIdr(45000)).toBe("Rp 45rb");
    expect(formatShortPriceIdr(500)).toBe("Rp 500");

    const readyCard = mapDiningTableToWaiterCard(
      {
        id: 2,
        outlet_id: 1,
        area_id: 1,
        area: { id: 1, name: "Terrace" },
        code: "T-02",
        capacity: 4,
        status: "ready",
        is_active: true,
      },
      { pendingRequests: [] },
    );

    expect(readyCard.status).toBe("ready");
    expect(readyCard.floor).toBe("Terrace");
    expect(readyCard.actionVariant).toBe("primary");
  });

  it("maps ready orders into FIFO waiter delivery tickets and pending calls", () => {
    const tickets = mapOrdersToWaiterReadyTickets([
      {
        id: 8,
        outlet_id: 1,
        dining_table_id: 4,
        dining_table: { id: 4, code: "T-04", status: "ready" },
        table_group_id: null,
        code: "ORD-008",
        status: "ready",
        payment_status: "unpaid",
        subtotal: 50000,
        discount_amount: 0,
        service_charge_percent: 5,
        service_charge_amount: 2500,
        tax_percent: 10,
        tax_amount: 5250,
        rounding_increment: 0,
        rounding_amount: 0,
        total_amount: 57750,
        paid_amount: 0,
        remaining_amount: 57750,
        items: [
          {
            id: 1,
            menu_id: 1,
            menu_name: "Es Teh",
            unit_price: 25000,
            quantity: 2,
            line_total: 50000,
            station: "bar",
            status: "ready",
            voided_at: null,
          },
        ],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ]);

    expect(tickets).toHaveLength(1);
    expect(tickets[0].station).toBe("Bar Station");
    expect(tickets[0].itemsSummary).toBe("2x Es Teh");

    const calls = mapServiceRequestsToWaiterCalls([
      {
        id: 3,
        outlet_id: 1,
        type: "call_waiter",
        status: "pending",
        notes: "Minta sendok",
        request_count: 2,
        table: { id: 4, code: "T-04" },
      },
    ]);
    expect(calls).toHaveLength(1);
    expect(calls[0].title).toBe("Minta sendok");
    expect(calls[0].receivedLabel).toBe("2x permintaan aktif");
  });
});
