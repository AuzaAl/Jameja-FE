import { describe, expect, it } from "vitest";
import {
  mapCategoriesReport,
  mapOrdersToAdminTransactions,
  mapOrdersToPosRecords,
  mapPaymentMethodsReport,
  mapSalesReportToKpis,
  mapSalesSeriesToTrend,
  mapShiftsToCashierRecords,
  mapTopMenusReport,
  resolveReportRange,
} from "./api";

describe("admin reports & operational mappers", () => {
  it("resolves preset report date ranges and aggregation granularity", () => {
    const ref = new Date("2026-11-15T10:00:00");
    expect(resolveReportRange("Hari Ini", ref)).toMatchObject({
      from: "2026-11-15",
      to: "2026-11-15",
      period: "daily",
    });
    expect(resolveReportRange("7 Hari", ref)).toMatchObject({
      from: "2026-11-09",
      to: "2026-11-15",
      period: "daily",
    });
    expect(resolveReportRange("Tahun Ini", ref)).toMatchObject({
      from: "2026-01-01",
      to: "2026-11-15",
      period: "monthly",
    });
  });

  it("maps sales report summary and series into dashboard KPIs and chart points", () => {
    const report = {
      period: "daily" as const,
      from: "2026-11-01",
      to: "2026-11-02",
      summary: {
        gross_sales: 500000,
        total_refunds: 50000,
        net_sales: 450000,
        total_orders: 5,
        average_order_value: 90000,
        cash_sales: 200000,
        non_cash_sales: 300000,
        tax_amount: 45000,
        service_charge_amount: 22500,
        discount_amount: 10000,
      },
      series: [
        {
          period: "2026-11-01",
          gross_sales: 200000,
          total_refunds: 0,
          net_sales: 200000,
          total_orders: 2,
          average_order_value: 100000,
          cash_sales: 100000,
          non_cash_sales: 100000,
        },
        {
          period: "2026-11-02",
          gross_sales: 300000,
          total_refunds: 50000,
          net_sales: 250000,
          total_orders: 3,
          average_order_value: 83333,
          cash_sales: 100000,
          non_cash_sales: 200000,
        },
      ],
    };

    const kpis = mapSalesReportToKpis(report);
    expect(kpis).toHaveLength(4);
    expect(kpis[0].value).toContain("500.000");
    expect(kpis[3].value).toContain("450.000");

    const trend = mapSalesSeriesToTrend(report);
    expect(trend.revenuePoints[1].isPeak).toBe(true);
    expect(trend.volumeBars[1].isPeak).toBe(true);
  });

  it("maps categories, top menus, payment channels, orders, and shifts", () => {
    const cats = mapCategoriesReport([
      {
        category_id: 1,
        category_name: "Mains",
        quantity_sold: 10,
        revenue: 750000,
        order_count: 5,
      },
      {
        category_id: 2,
        category_name: "Minuman",
        quantity_sold: 8,
        revenue: 250000,
        order_count: 4,
      },
    ]);
    expect(cats[0].percentage).toBe(75);
    expect(cats[1].percentage).toBe(25);

    const menus = mapTopMenusReport([
      {
        menu_id: 4,
        menu_name: "Chicken Biryani",
        quantity_sold: 12,
        revenue: 600000,
        order_count: 6,
      },
    ]);
    expect(menus[0]).toMatchObject({ rank: 1, portions: 12, marginPercent: 100 });

    const channels = mapPaymentMethodsReport([
      {
        method: "qris",
        label: "QRIS",
        total: 400000,
        count: 4,
        refunds: 0,
        refund_count: 0,
        net_total: 400000,
      },
    ]);
    expect(channels[0]).toMatchObject({ name: "QRIS", percentage: 100 });

    const sampleOrder = {
      id: 101,
      outlet_id: 1,
      dining_table_id: 4,
      dining_table: { id: 4, code: "T-04", status: "occupied" },
      table_group_id: null,
      code: "ORD-101",
      status: "served",
      payment_status: "paid",
      subtotal: 100000,
      discount_amount: 0,
      service_charge_percent: 5,
      service_charge_amount: 5000,
      tax_percent: 10,
      tax_amount: 10500,
      rounding_increment: 100,
      rounding_amount: 0,
      total_amount: 115500,
      paid_amount: 115500,
      remaining_amount: 0,
      opened_by: { id: 7, name: "Kasir Ana" },
      created_at: "2026-11-15T10:00:00Z",
      updated_at: "2026-11-15T10:15:00Z",
      items: [],
    };

    const adminTx = mapOrdersToAdminTransactions([sampleOrder]);
    expect(adminTx[0]).toMatchObject({ orderCode: "ORD-101", status: "Lunas", tableCode: "T-04" });

    const posTx = mapOrdersToPosRecords([sampleOrder], 7);
    expect(posTx[0]).toMatchObject({ orderCode: "ORD-101", status: "lunas", isMyTable: true });

    const shifts = mapShiftsToCashierRecords([
      {
        id: 3,
        outlet_id: 1,
        status: "open",
        opened_at: "2026-11-15T08:00:00Z",
        closed_at: null,
        opening_cash: 500000,
        expected_cash: 750000,
        counted_cash: null,
        cash_difference: null,
        cash_sales: 250000,
        non_cash_sales: 400000,
        total_orders: 6,
        opening_notes: null,
        closing_notes: null,
        opened_by: { id: 7, name: "Ana R." },
      },
    ]);
    expect(shifts[0]).toMatchObject({
      shiftCode: "SHF-003",
      cashierInitials: "AR",
      status: "Shift Berjalan",
    });
  });
});
