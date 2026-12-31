import { FALLBACK_MENU_IMAGE } from "@/features/admin/menu/api";
import type {
  CategoryDistributionItem,
  DailyRevenuePoint,
  DailyVolumeBar,
  PaymentChannelItem,
  ReportKpiItem,
  TopMenuItem,
} from "@/features/admin/laporan/types";
import type {
  AdminTableSession,
  AdminTransaction,
  CashierShiftRecord,
  PaymentMethodType,
  TransactionStatus,
} from "@/features/admin/transaksi/types";
import type { OrderDto, TableSummaryDto } from "@/features/pos/api";
import type { PosOrderRecord } from "@/features/pos/transaksi-data";
import type { ShiftDto } from "@/features/shifts/api";
import { apiClient, apiGet } from "@/lib/api-client";

export interface SalesSummaryDto {
  gross_sales: number;
  total_refunds: number;
  net_sales: number;
  total_orders: number;
  average_order_value: number;
  cash_sales: number;
  non_cash_sales: number;
  tax_amount: number;
  service_charge_amount: number;
  discount_amount: number;
}

export interface SalesSeriesPointDto {
  period: string;
  gross_sales: number;
  total_refunds: number;
  net_sales: number;
  total_orders: number;
  average_order_value: number;
  cash_sales: number;
  non_cash_sales: number;
}

export interface SalesReportDto {
  period: "daily" | "monthly";
  from: string;
  to: string;
  summary: SalesSummaryDto;
  series: SalesSeriesPointDto[];
}

export interface TopMenuReportRowDto {
  menu_id: number | null;
  menu_name: string;
  quantity_sold: number;
  revenue: number;
  order_count: number;
}

export interface CategoryReportRowDto {
  category_id: number | null;
  category_name: string;
  quantity_sold: number;
  revenue: number;
  order_count: number;
}

export interface PaymentMethodReportRowDto {
  method: string;
  label: string;
  total: number;
  count: number;
  refunds: number;
  refund_count: number;
  net_total: number;
}

export interface SensitiveActionAuditDto {
  id: number;
  log_name: string;
  event: string;
  action_type: string;
  description: string;
  subject_type: string | null;
  subject_id: number | null;
  causer?: { id: number; name: string } | null;
  properties: Record<string, unknown>;
  created_at: string | null;
}

export interface ReportDateQuery {
  from?: string;
  to?: string;
  period?: "daily" | "monthly";
  outlet_id?: number;
}

function formatRupiahCompact(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function resolveReportRange(
  selectedPeriod: string,
  now: Date = new Date(),
): { from: string; to: string; period: "daily" | "monthly"; label: string } {
  const end = new Date(now);
  const start = new Date(now);

  if (selectedPeriod === "Hari Ini") {
    return {
      from: toIsoDate(start),
      to: toIsoDate(end),
      period: "daily",
      label: end.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }),
    };
  }

  if (selectedPeriod === "7 Hari") {
    start.setDate(start.getDate() - 6);
    return {
      from: toIsoDate(start),
      to: toIsoDate(end),
      period: "daily",
      label: `${start.toLocaleDateString("id-ID", { day: "numeric", month: "short" })} - ${end.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}`,
    };
  }

  if (selectedPeriod === "Tahun Ini") {
    start.setMonth(0, 1);
    return {
      from: toIsoDate(start),
      to: toIsoDate(end),
      period: "monthly",
      label: `Jan - ${end.toLocaleDateString("id-ID", { month: "short", year: "numeric" })}`,
    };
  }

  start.setDate(1);
  return {
    from: toIsoDate(start),
    to: toIsoDate(end),
    period: "daily",
    label: `${start.toLocaleDateString("id-ID", { day: "numeric", month: "short" })} - ${end.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}`,
  };
}

export async function fetchSalesReport(params?: ReportDateQuery): Promise<SalesReportDto> {
  return apiGet<SalesReportDto>("/reports/sales", { params });
}

export async function fetchTopMenusReport(
  params?: ReportDateQuery & { limit?: number },
): Promise<{ from: string; to: string; menus: TopMenuReportRowDto[] }> {
  return apiGet<{ from: string; to: string; menus: TopMenuReportRowDto[] }>("/reports/menus", {
    params,
  });
}

export async function fetchCategoriesReport(
  params?: ReportDateQuery,
): Promise<{ from: string; to: string; categories: CategoryReportRowDto[] }> {
  return apiGet<{ from: string; to: string; categories: CategoryReportRowDto[] }>(
    "/reports/categories",
    { params },
  );
}

export async function fetchPaymentMethodsReport(
  params?: ReportDateQuery,
): Promise<{ from: string; to: string; methods: PaymentMethodReportRowDto[] }> {
  return apiGet<{ from: string; to: string; methods: PaymentMethodReportRowDto[] }>(
    "/reports/payment-methods",
    { params },
  );
}

export async function fetchSensitiveActionsAuditLog(params?: {
  action_type?: string;
  per_page?: number;
  page?: number;
}): Promise<SensitiveActionAuditDto[]> {
  return apiGet<SensitiveActionAuditDto[]>("/audit/sensitive-actions", { params });
}

export async function downloadReportExport(
  endpoint: "sales" | "menus" | "categories" | "payment-methods",
  params: ReportDateQuery & { limit?: number },
  format: "csv" | "xlsx",
): Promise<string> {
  const response = await apiClient.get<Blob>(`/reports/${endpoint}`, {
    params: { ...params, format },
    responseType: "blob",
  });

  const disposition = response.headers["content-disposition"] as string | undefined;
  const filenameMatch = disposition?.match(/filename="?([^"]+)"?/i);
  const fileName = filenameMatch?.[1] ?? `laporan-${endpoint}.${format}`;

  if (typeof window !== "undefined") {
    const blob = new Blob([response.data]);
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  return fileName;
}

const CHART_PALETTE = [
  { color: "#2563EB", gradient: "linear-gradient(90deg, #1D4ED8 0%, #3B82F6 100%)" },
  { color: "#60A5FA", gradient: "linear-gradient(90deg, #60A5FA 0%, #93C5FD 100%)" },
  { color: "#0D9488", gradient: "linear-gradient(90deg, #0D9488 0%, #2DD4BF 100%)" },
  { color: "#A78BFA", gradient: "linear-gradient(90deg, #8B5CF6 0%, #C4B5FD 100%)" },
  { color: "#CBD5E1", gradient: "#E2E8F0" },
];

export function mapSalesReportToKpis(report: SalesReportDto): ReportKpiItem[] {
  const { summary } = report;
  const refundNote =
    summary.total_refunds > 0
      ? `Refund ${formatRupiahCompact(summary.total_refunds)}`
      : "Tanpa refund";

  return [
    {
      id: "kpi-gross-revenue",
      title: "Pendapatan Kotor",
      value: formatRupiahCompact(summary.gross_sales),
      changeText: `${summary.total_orders} order`,
      changePositive: summary.gross_sales > 0,
      subText: `PB1 ${formatRupiahCompact(summary.tax_amount)} · Service ${formatRupiahCompact(summary.service_charge_amount)}`,
      actionText: `${report.from} s/d ${report.to}`,
    },
    {
      id: "kpi-total-transactions",
      title: "Total Order Lunas",
      value: String(summary.total_orders),
      changeText: summary.cash_sales > 0 ? "Tunai + Non-Tunai" : "Non-Tunai",
      changePositive: true,
      subText: `Non-tunai ${formatRupiahCompact(summary.non_cash_sales)}`,
      actionText: `Tunai ${formatRupiahCompact(summary.cash_sales)}`,
    },
    {
      id: "kpi-aov",
      title: "Rata-rata Order (AOV)",
      value: formatRupiahCompact(summary.average_order_value),
      changeText:
        summary.discount_amount > 0
          ? `Diskon ${formatRupiahCompact(summary.discount_amount)}`
          : "Normal",
      changePositive: true,
      subText: "Rata-rata nilai per order lunas",
      actionText: report.period === "monthly" ? "Agregat Bulanan" : "Agregat Harian",
    },
    {
      id: "kpi-net-profit",
      title: "Pendapatan Bersih",
      value: formatRupiahCompact(summary.net_sales),
      changeText: refundNote,
      changePositive: summary.total_refunds === 0,
      subText: "Gross sales dikurangi refund",
      actionText: "Periode Aktif",
    },
  ];
}

export function mapSalesSeriesToTrend(report: SalesReportDto): {
  revenuePoints: DailyRevenuePoint[];
  volumeBars: DailyVolumeBar[];
} {
  const maxRevenue = Math.max(...report.series.map((p) => p.net_sales), 0);
  const maxOrders = Math.max(...report.series.map((p) => p.total_orders), 0);

  const revenuePoints: DailyRevenuePoint[] = report.series.map((point) => {
    const label =
      report.period === "monthly"
        ? point.period
        : new Date(`${point.period}T00:00:00`).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
          });
    return {
      date: point.period,
      amount: point.net_sales,
      label,
      isPeak: maxRevenue > 0 && point.net_sales === maxRevenue,
    };
  });

  const volumeBars: DailyVolumeBar[] = report.series.map((point) => {
    const dayName =
      report.period === "monthly"
        ? point.period
        : new Date(`${point.period}T00:00:00`).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
          });
    return {
      dayName,
      orderCount: point.total_orders,
      isPeak: maxOrders > 0 && point.total_orders === maxOrders,
    };
  });

  return { revenuePoints, volumeBars };
}

export function mapCategoriesReport(rows: CategoryReportRowDto[]): CategoryDistributionItem[] {
  const totalRevenue = rows.reduce((sum, r) => sum + Number(r.revenue || 0), 0);
  return rows.map((row, idx) => {
    const style = CHART_PALETTE[idx % CHART_PALETTE.length];
    const percentage = totalRevenue > 0 ? Math.round((row.revenue / totalRevenue) * 100) : 0;
    return {
      name: row.category_name,
      amountText: `${formatRupiahCompact(row.revenue)} (${percentage}%)`,
      percentage,
      color: style.color,
      gradient: style.gradient,
    };
  });
}

export function mapTopMenusReport(rows: TopMenuReportRowDto[]): TopMenuItem[] {
  const totalRevenue = rows.reduce((sum, r) => sum + Number(r.revenue || 0), 0);
  return rows.map((row, idx) => ({
    rank: idx + 1,
    name: row.menu_name,
    portions: row.quantity_sold,
    revenue: row.revenue,
    // Share of top-menus revenue since BE menu entity has no COGS/HPP field yet
    marginPercent: totalRevenue > 0 ? Math.round((row.revenue / totalRevenue) * 100) : 0,
    image: FALLBACK_MENU_IMAGE,
  }));
}

export function mapPaymentMethodsReport(rows: PaymentMethodReportRowDto[]): PaymentChannelItem[] {
  const total = rows.reduce((sum, r) => sum + Math.max(0, Number(r.net_total || 0)), 0);
  return rows.map((row, idx) => {
    const style = CHART_PALETTE[idx % CHART_PALETTE.length];
    const net = Math.max(0, Number(row.net_total || 0));
    return {
      name: row.label || row.method.toUpperCase(),
      amount: net,
      percentage: total > 0 ? Math.round((net / total) * 100) : 0,
      color: style.color,
      gradient: style.gradient,
    };
  });
}

function formatWibTime(iso?: string | null): string {
  if (!iso) return "-";
  return `${new Date(iso).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  })} WIB`;
}

function mapBeOrderStatusToAdminStatus(order: OrderDto): TransactionStatus {
  const payment = (order.payment_status ?? "").toLowerCase();
  const status = (order.status ?? "").toLowerCase();
  if (payment === "refunded") return "Refund";
  if (status === "cancelled") return "Void";
  if (payment === "paid") return "Lunas";
  return "Open Bill";
}

function mapSourceToChannel(order: OrderDto): AdminTransaction["channel"] {
  const source = (order.source ?? order.opened_via ?? "").toLowerCase();
  if (source === "qr" || source === "qr_self_order") return "QR Self-Order";
  if (source === "waiter") return "Waiter";
  return "Kasir POS";
}

export function inferPaymentLabel(order: OrderDto): PaymentMethodType {
  if ((order.payment_status ?? "").toLowerCase() !== "paid") return "Belum Bayar";
  const method = (order.primary_payment_method ?? "").toLowerCase();
  if (method === "cash") return "Tunai";
  if (method === "card" || method === "edc" || method === "debit" || method === "credit") {
    return "Kartu Debit";
  }
  if (method === "transfer") return "Transfer";
  if (method === "ewallet") return "E-Wallet";
  if (method === "qris") return "QRIS";
  if (order.primary_payment_method_label) {
    const labelLower = order.primary_payment_method_label.toLowerCase();
    if (labelLower.includes("tunai") || labelLower.includes("cash")) return "Tunai";
    if (
      labelLower.includes("debit") ||
      labelLower.includes("kartu") ||
      labelLower.includes("edc")
    ) {
      return "Kartu Debit";
    }
    if (labelLower.includes("transfer")) return "Transfer";
    if (labelLower.includes("e-wallet") || labelLower.includes("ewallet")) return "E-Wallet";
    if (labelLower.includes("qris")) return "QRIS";
  }
  return "Lainnya";
}

export function mapOrdersToAdminTransactions(orders: OrderDto[]): AdminTransaction[] {
  return orders.map((order) => {
    const tableCode = order.dining_table?.code ?? "Counter";
    return {
      id: String(order.id),
      orderCode: order.code,
      sessionCode: `SES-${order.id}`,
      tableCode,
      tableArea: order.dining_table ? "Dine In" : "Counter",
      guestName: order.notes?.trim() || `Tamu Meja ${tableCode}`,
      guestCount: 1,
      channel: mapSourceToChannel(order),
      staffName: order.opened_by?.name ?? (order.source === "qr" ? "Pelanggan QR" : "Kasir"),
      paymentMethod: inferPaymentLabel(order),
      status: mapBeOrderStatusToAdminStatus(order),
      createdAt: formatWibTime(order.created_at),
      paidAt: order.payment_status === "paid" ? formatWibTime(order.updated_at) : undefined,
      subtotalRp: Number(order.subtotal ?? 0),
      serviceChargeRp: Number(order.service_charge_amount ?? 0),
      taxRp: Number(order.tax_amount ?? 0),
      discountRp: Number(order.discount_amount ?? 0),
      totalRp: Number(order.total_amount ?? 0),
      items: (order.items ?? []).map((item) => ({
        id: String(item.id),
        name: item.menu_name,
        qty: Number(item.quantity ?? 1),
        unitPriceRp: Number(item.unit_price ?? 0),
        station: item.station === "bar" ? "Bar" : "Kitchen",
        note: item.notes ?? undefined,
      })),
    };
  });
}

export function mapTableSummariesToAdminSessions(
  summaries: TableSummaryDto[],
): AdminTableSession[] {
  return summaries
    .filter((s) => s.active_session !== null)
    .map((summary) => {
      const session = summary.active_session!;
      const openedAtDate = new Date(session.created_at);
      const mins = Math.max(1, Math.round((Date.now() - openedAtDate.getTime()) / 60000));
      const status =
        summary.status === "billing" ||
        (session.remaining_amount > 0 && session.status === "served")
          ? "Menunggu Bayar"
          : "Aktif";
      return {
        id: `ses-${summary.table.id}`,
        sessionCode: session.code,
        tableCode: summary.table.code,
        tableArea: summary.table.area?.name ?? "Main Hall",
        guestCount: summary.table.capacity,
        openedAt: formatWibTime(session.created_at),
        durationLabel: `${mins} mnt`,
        orderCount: summary.orders_count,
        runningTotalRp: Number(summary.total_bill ?? session.total_amount ?? 0),
        primaryChannel: mapSourceToChannel(session),
        picStaff: session.opened_by?.name ?? "Kasir / QR",
        status,
      };
    });
}

export function mapShiftsToCashierRecords(shifts: ShiftDto[]): CashierShiftRecord[] {
  return shifts.map((shift) => {
    const name = shift.opened_by?.name ?? "Kasir";
    const initials = name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("");
    return {
      id: String(shift.id),
      shiftCode: `SHF-${String(shift.id).padStart(3, "0")}`,
      cashierName: name,
      cashierInitials: initials || "KS",
      terminalName: `Outlet #${shift.outlet_id}`,
      openedAt: formatWibTime(shift.opened_at),
      closedAt: shift.closed_at ? formatWibTime(shift.closed_at) : undefined,
      openingCashRp: Number(shift.opening_cash ?? 0),
      cashSalesRp: Number(shift.cash_sales ?? 0),
      nonCashSalesRp: Number(shift.non_cash_sales ?? 0),
      totalTransactions: Number(shift.total_orders ?? 0),
      expectedCashRp: Number(shift.expected_cash ?? shift.opening_cash ?? 0),
      actualCashRp: shift.counted_cash ?? undefined,
      status: shift.status === "open" ? "Shift Berjalan" : "Tutup Shift",
    };
  });
}

export function mapOrdersToPosRecords(
  orders: OrderDto[],
  currentUserId?: number | null,
): PosOrderRecord[] {
  return orders.map((order) => {
    const statusLower = (order.status ?? "").toLowerCase();
    const paymentLower = (order.payment_status ?? "").toLowerCase();
    const status: PosOrderRecord["status"] =
      statusLower === "cancelled" || paymentLower === "refunded"
        ? "void"
        : paymentLower === "paid"
          ? "lunas"
          : "open-bill";

    const tableShort = order.dining_table?.code ? `Meja ${order.dining_table.code}` : "Counter";
    const items = order.items ?? [];
    const itemCount = items.reduce((sum, item) => sum + Number(item.quantity ?? 1), 0);
    const subtotalRp = Number(order.subtotal ?? 0);
    const discountRp = Number(order.discount_amount ?? 0);

    return {
      id: String(order.id),
      orderCode: order.code,
      tableChannel: `${tableShort} · Dine In`,
      tableShort,
      timeWib: formatWibTime(order.created_at),
      paymentLabel:
        status === "lunas" ? "Lunas" : status === "void" ? "Void/Refund" : "Belum Bayar",
      paymentShort: status === "lunas" ? "Lunas" : status === "void" ? "Void" : "Open",
      staffName: order.opened_by?.name ?? (order.source === "qr" ? "QR Guest" : "Kasir"),
      guestName: order.notes?.trim() || tableShort,
      isMyTable: currentUserId != null && order.opened_by?.id === currentUserId,
      totalRp: Number(order.total_amount ?? 0),
      subtotalRp,
      itemCount,
      discountPercent:
        subtotalRp > 0 && discountRp > 0 ? Math.round((discountRp / subtotalRp) * 100) : 0,
      discountRp,
      serviceChargePercent: Number(order.service_charge_percent ?? 0),
      serviceChargeAmountRp: Number(order.service_charge_amount ?? 0),
      taxPercent: Number(order.tax_percent ?? 0),
      taxAmountRp: Number(order.tax_amount ?? 0),
      roundingIncrement: Number(order.rounding_increment ?? 0),
      roundingAmountRp: Number(order.rounding_amount ?? 0),
      remainingRp: Number(order.remaining_amount ?? order.total_amount ?? 0),
      serviceAndTaxRp: Number(order.service_charge_amount ?? 0) + Number(order.tax_amount ?? 0),
      status,
      items: items.map((item) => ({
        label: `${item.quantity}× ${item.menu_name}`,
        amountRp: Number(item.line_total ?? item.unit_price * item.quantity),
      })),
    };
  });
}
