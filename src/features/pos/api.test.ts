import { describe, expect, it } from "vitest";
import {
  mapBeFloorZone,
  mapBeOrderItemsToPos,
  mapBeTableStatusToFloorTableStatus,
  mapDiningTableToFloorTable,
  mapServiceRequestsToInbox,
} from "./api";

describe("pos api mappers", () => {
  it("maps floor zones and table statuses with calling/billed precedence", () => {
    expect(mapBeFloorZone("Outdoor Rooftop")).toBe("Rooftop");
    expect(mapBeFloorZone("Lantai 2 VIP")).toBe("2nd Floor");
    expect(mapBeFloorZone("Main Dining")).toBe("1st Floor");

    expect(mapBeTableStatusToFloorTableStatus("occupied", { hasCall: true })).toEqual({
      status: "CALLING",
      statusTag: "Calling",
    });
    expect(mapBeTableStatusToFloorTableStatus("occupied", { hasBillRequest: true })).toEqual({
      status: "BILLED",
      statusTag: "Billed",
    });
    expect(mapBeTableStatusToFloorTableStatus("paid")).toEqual({
      status: "DIRTY",
      statusTag: "Lunas",
    });
    expect(mapBeTableStatusToFloorTableStatus("paid", { hasBillRequest: true })).toEqual({
      status: "DIRTY",
      statusTag: "Lunas",
    });
    expect(
      mapBeTableStatusToFloorTableStatus("payment", {
        hasBillRequest: true,
        paymentStatus: "paid",
      }),
    ).toEqual({
      status: "DIRTY",
      statusTag: "Lunas",
    });
    expect(mapBeTableStatusToFloorTableStatus("available", { isActive: false })).toEqual({
      status: "BLOCKED",
      statusTag: "Blocked",
    });
    expect(
      mapBeTableStatusToFloorTableStatus("available", { activeOrderStatus: "served" }),
    ).toEqual({
      status: "OCCUPIED",
      statusTag: "In use",
    });
  });

  it("maps DiningTableDto + active OrderDto + pending service requests into FloorTable", () => {
    const table = mapDiningTableToFloorTable(
      {
        id: 10,
        outlet_id: 1,
        area_id: 2,
        area: { id: 2, name: "Lantai 2" },
        code: "T-10",
        name: "Meja 10",
        capacity: 6,
        pos_x: 464,
        pos_y: 256,
        status: "processing",
        status_label: "Diproses",
        is_active: true,
      },
      {
        index: 7,
        tableGroupId: 3,
        activeOrder: {
          id: 55,
          outlet_id: 1,
          dining_table_id: 10,
          table_group_id: 3,
          code: "ORD-055",
          status: "preparing",
          payment_status: "unpaid",
          subtotal: 100000,
          discount_amount: 10000,
          service_charge_percent: 5,
          service_charge_amount: 4500,
          tax_percent: 10,
          tax_amount: 9450,
          rounding_increment: 100,
          rounding_amount: 50,
          total_amount: 104000,
          paid_amount: 0,
          remaining_amount: 104000,
          notes: "Bpk. Andi",
          opened_by: { id: 2, name: "Ana" },
          items: [
            {
              id: 1,
              menu_id: 9,
              menu_name: "Nasi Biryani",
              unit_price: 50000,
              quantity: 2,
              line_total: 100000,
              station: "kitchen",
              status: "preparing",
              voided_at: null,
            },
            {
              id: 2,
              menu_id: 10,
              menu_name: "Teh Void",
              unit_price: 15000,
              quantity: 1,
              line_total: 15000,
              station: "bar",
              status: "cancelled",
              voided_at: "2026-12-01T10:00:00Z",
            },
          ],
          created_at: "2026-12-01T07:00:00Z",
          updated_at: "2026-12-01T07:05:00Z",
        },
        pendingRequests: [
          {
            id: 99,
            outlet_id: 1,
            type: "call_waiter",
            status: "pending",
            table: { id: 10, code: "T-10" },
          },
        ],
      },
    );

    expect(table.zone).toBe("2nd Floor");
    expect(table.x).toBe(464);
    expect(table.y).toBe(256);
    expect(table.status).toBe("CALLING");
    expect(table.hasCall).toBe(true);
    expect(table.activeOrderId).toBe(55);
    expect(table.tableGroupId).toBe(3);
    expect(table.discountPercent).toBe(10);
    expect(table.orders).toHaveLength(1);
    expect(table.orders[0].menuId).toBe(9);
  });

  it("maps only pending service requests into inbox notifications", () => {
    const zoneMap = new Map([[10, "2nd Floor" as const]]);
    const notifications = mapServiceRequestsToInbox(
      [
        {
          id: 1,
          outlet_id: 1,
          type: "request_bill",
          status: "pending",
          notes: "Minta bill QRIS",
          table: { id: 10, code: "T-10" },
          session: {
            id: 55,
            code: "ORD-055",
            status: "ready",
            payment_status: "unpaid",
            total_amount: 104000,
          },
        },
        {
          id: 2,
          outlet_id: 1,
          type: "call_waiter",
          status: "completed",
          table: { id: 10, code: "T-10" },
        },
      ],
      zoneMap,
    );

    expect(notifications).toHaveLength(1);
    expect(notifications[0].zone).toBe("2nd Floor");
    expect(notifications[0].type).toBe("bill");
    expect(notifications[0].total).toBe(104000);
    expect(mapBeOrderItemsToPos(undefined)).toEqual([]);
  });
});
