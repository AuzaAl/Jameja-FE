import { describe, expect, it } from "vitest";
import { mapOperationalAlertsToInbox, mapServiceRequestsToInbox } from "../api";
import {
  computeElapsedMinutes,
  formatElapsedLabel,
  type OperationalAlertDto,
} from "./use-operational-alerts";
import type { FloorZone } from "../types";

describe("use-operational-alerts helpers", () => {
  const baseNow = new Date("2026-12-21T12:30:00+07:00").getTime();

  it("formats elapsed durations accurately without static placeholders", () => {
    expect(formatElapsedLabel("2026-12-21T12:29:40+07:00", baseNow)).toBe("Baru saja");
    expect(formatElapsedLabel("2026-12-21T12:23:00+07:00", baseNow)).toBe("7 mnt");
    expect(formatElapsedLabel("2026-12-21T11:00:00+07:00", baseNow)).toBe("1 jam 30 mnt");
    expect(formatElapsedLabel("2026-12-21T10:30:00+07:00", baseNow)).toBe("2 jam");
    expect(computeElapsedMinutes(null, baseNow)).toBe(0);
  });

  it("maps SLA alerts to inbox items and skips duplicate service_request.overdue entries", () => {
    const zones = new Map<number, FloorZone>([[12, "2nd Floor"]]);
    const alerts: OperationalAlertDto[] = [
      {
        id: "table.paid_overdue:table:12",
        rule: "table.paid_overdue",
        severity: "warning",
        audience: ["cashier", "waiter"],
        entity_type: "table",
        entity_id: 12,
        table_id: 12,
        table_code: "T-04",
        order_id: 88,
        order_code: "ORD-88",
        title: "Meja Lunas Belum Ditutup",
        message: "Meja T-04 sudah lunas 7 menit lalu dan belum ditutup atau dibersihkan.",
        elapsed_minutes: 7,
        threshold_minutes: 5,
        occurred_at: "2026-12-21T12:23:00+07:00",
      },
      {
        id: "service_request.overdue:service_request:5",
        rule: "service_request.overdue",
        severity: "warning",
        audience: ["cashier"],
        entity_type: "service_request",
        entity_id: 5,
        table_id: 12,
        table_code: "T-04",
        order_id: 88,
        order_code: "ORD-88",
        title: "Minta Bill Belum Direspon",
        message: "Meja T-04 meminta bill sejak 3 menit lalu.",
        elapsed_minutes: 3,
        threshold_minutes: 2,
        occurred_at: "2026-12-21T12:27:00+07:00",
      },
    ];

    const mapped = mapOperationalAlertsToInbox(alerts, zones, baseNow);
    expect(mapped).toHaveLength(1);
    expect(mapped[0]).toMatchObject({
      type: "alert",
      alertRule: "table.paid_overdue",
      tableId: 12,
      tableNumber: "T-04",
      zone: "2nd Floor",
      timeAgo: "7 mnt",
      primaryActionLabel: "Tutup & Bersihkan",
    });
  });

  it("maps pending service requests with live elapsed time instead of static Aktif", () => {
    const zones = new Map<number, FloorZone>([[3, "1st Floor"]]);
    const items = mapServiceRequestsToInbox(
      [
        {
          id: 9,
          outlet_id: 1,
          type: "request_bill",
          status: "pending",
          table: { id: 3, code: "IND-03" },
          requested_at: "2026-12-21T12:25:00+07:00",
        },
      ],
      zones,
      baseNow,
    );
    expect(items[0]?.timeAgo).toBe("5 mnt");
    expect(items[0]?.primaryActionLabel).toBe("Proses Kasir");
  });
});
