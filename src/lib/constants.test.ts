import { describe, expect, it } from "vitest";

import {
  ORDER_STATUS_LABEL,
  PAYMENT_STATUS_LABEL,
  ROLE_HOME,
  TABLE_STATUS_LABEL,
} from "@/lib/constants";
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
    expect(ROLE_HOME.waiter).toBe("/pos");
    expect(ROLE_HOME.kitchen).toBe("/kitchen");
    expect(ROLE_HOME.admin).toBe("/admin");
    expect(ROLE_HOME.supervisor).toBe("/supervisor");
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
