import { describe, expect, it } from "vitest";

import {
  BE_ORDER_STATUS,
  BE_PAYMENT_STATUS,
  BE_TABLE_STATUS,
  ORDER_STATUS,
  ORDER_STATUS_LABEL,
  PAYMENT_STATUS,
  PAYMENT_STATUS_LABEL,
  ROLE_HOME,
  TABLE_STATUS,
  TABLE_STATUS_LABEL,
  mapBeOrderStatusToUi,
  mapBePaymentStatusToUi,
  mapBeTableStatusToUi,
  normalizeRole,
} from "@/lib/constants";
import { channels, events } from "@/lib/echo";
import { queryKeys } from "@/lib/query-keys";

describe("domain constants", () => {
  it("labels every order status in Indonesian", () => {
    expect(ORDER_STATUS_LABEL.NEW).toBe("Baru");
    expect(ORDER_STATUS_LABEL.PREPARING).toBe("Diproses");
    expect(ORDER_STATUS_LABEL.READY).toBe("Siap");
    expect(ORDER_STATUS_LABEL.SERVED).toBe("Disajikan");
  });

  it("labels every payment status", () => {
    expect(Object.keys(PAYMENT_STATUS_LABEL)).toHaveLength(4);
  });

  it("covers the 7 table statuses including PAID-not-closed and CLEANING", () => {
    expect(Object.keys(TABLE_STATUS_LABEL)).toHaveLength(7);
    expect(TABLE_STATUS_LABEL.CLEANING).toBe("Dibersihkan");
  });

  it("routes every role to a home page", () => {
    expect(ROLE_HOME.kasir).toBe("/pos");
    expect(ROLE_HOME.waiter).toBe("/waiter");
    expect(ROLE_HOME.kitchen).toBe("/kitchen");
    expect(ROLE_HOME.admin).toBe("/admin");
    expect(ROLE_HOME.supervisor).toBe("/supervisor");
    expect(ROLE_HOME.bar).toBe("/bar");
  });

  it("maps lowercase BE enums to UI status constants", () => {
    expect(mapBeOrderStatusToUi(BE_ORDER_STATUS.PAID)).toBe(ORDER_STATUS.SERVED);
    expect(mapBePaymentStatusToUi(BE_PAYMENT_STATUS.PARTIALLY_PAID)).toBe(
      PAYMENT_STATUS.PAYMENT_PENDING,
    );
    expect(mapBeTableStatusToUi(BE_TABLE_STATUS.PROCESSING)).toBe(TABLE_STATUS.PREPARING);
    expect(mapBeTableStatusToUi(BE_TABLE_STATUS.PAID)).toBe(TABLE_STATUS.CLEANING);
    expect(normalizeRole(["bar"])).toBe("bar");
  });
});

describe("reverb contract", () => {
  it("formats official BE private channels and dot-prefixed events", () => {
    expect(channels.orders(1)).toBe("outlet.1.orders");
    expect(channels.kdsKitchen(1)).toBe("outlet.1.kds.kitchen");
    expect(channels.kdsBar(1)).toBe("outlet.1.kds.bar");
    expect(channels.tables(1)).toBe("outlet.1.tables");
    expect(channels.cashier(1)).toBe("outlet.1.cashier");
    expect(channels.waiter(1)).toBe("outlet.1.waiter");
    expect(channels.user(9)).toBe("App.Models.User.9");
    expect(events.orderSubmitted).toBe(".order.submitted");
    expect(events.tableStatusChanged).toBe(".table.status.changed");
  });
});

describe("query keys", () => {
  it("nests detail keys under their list namespace for easy invalidation", () => {
    expect(queryKeys.orders.detail(42)).toEqual(["orders", "detail", 42]);
    expect(queryKeys.orders.all[0]).toBe("orders");
  });

  it("produces distinct keys for different params", () => {
    const a = queryKeys.menu.list({ category: "kopi" });
    const b = queryKeys.menu.list({ category: "teh" });
    expect(a).not.toEqual(b);
  });
});
