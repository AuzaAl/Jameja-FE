import { FALLBACK_MENU_IMAGE, type MenuDto } from "@/features/admin/menu/api";
import type { DiningTableDto } from "@/features/admin/meja/api";
import { apiDelete, apiGet, apiPatch, apiPost, apiPut, withIdempotency } from "@/lib/api-client";
import { formatElapsedLabel, type OperationalAlertDto } from "./hooks/use-operational-alerts";
import type {
  CatalogDish,
  FloorTable,
  FloorZone,
  InboxNotification,
  OrderItem,
  OrderStatus,
  TableStatus,
} from "./types";

export interface TableGroupDto {
  id: number;
  outlet_id: number;
  name: string | null;
  display_name: string;
  status: string;
  status_label?: string;
  total_capacity: number;
  tables_count: number;
  tables?: DiningTableDto[];
  active_order?: OrderDto | null;
}

export interface OrderItemDto {
  id: number;
  menu_id: number | null;
  menu_name: string;
  unit_price: number;
  quantity: number;
  line_total: number;
  station: "kitchen" | "bar";
  station_label?: string | null;
  status: string;
  status_label?: string | null;
  notes?: string | null;
  voided_at?: string | null;
  void_reason?: string | null;
}

export interface OrderDto {
  id: number;
  outlet_id: number;
  dining_table_id: number | null;
  dining_table?: {
    id: number;
    code: string;
    name?: string | null;
    status: string;
    status_label?: string | null;
  } | null;
  table_group_id: number | null;
  table_group?: TableGroupDto | null;
  code: string;
  status: string;
  status_label?: string | null;
  status_changed_at?: string | null;
  status_elapsed_minutes?: number;
  payment_status: string;
  payment_status_label?: string | null;
  primary_payment_method?: string | null;
  primary_payment_method_label?: string | null;
  voucher_code?: string | null;
  subtotal: number;
  discount_amount: number;
  service_charge_percent: number;
  service_charge_amount: number;
  tax_percent: number;
  tax_amount: number;
  rounding_increment: number;
  rounding_amount: number;
  total_amount: number;
  paid_amount: number;
  remaining_amount: number;
  notes?: string | null;
  items?: OrderItemDto[];
  opened_via?: string | null;
  source?: string | null;
  opened_by?: { id: number; name: string } | null;
  created_at: string;
  updated_at: string;
}

export interface TableSummaryDto {
  table: DiningTableDto;
  status: string;
  status_label?: string;
  active_session: OrderDto | null;
  orders: OrderDto[];
  total_bill: number;
  unpaid_total: number;
  orders_count: number;
}

export interface ServiceRequestDto {
  id: number;
  outlet_id: number;
  type: "call_waiter" | "request_bill";
  type_label?: string;
  status: "pending" | "completed" | "cancelled";
  status_label?: string;
  notes?: string | null;
  request_count?: number;
  table?: {
    id: number;
    code: string;
    name?: string | null;
    status?: string;
    status_label?: string;
  } | null;
  session?: {
    id: number;
    code: string;
    status: string;
    payment_status: string;
    total_amount: number;
  } | null;
  requested_at?: string | null;
  created_at?: string | null;
}

export function mapBeFloorZone(areaName?: string | null): FloorZone {
  const normalized = (areaName ?? "").toLowerCase();
  if (
    normalized.includes("rooftop") ||
    normalized.includes("terrace") ||
    normalized.includes("outdoor")
  ) {
    return "Rooftop";
  }
  if (normalized.includes("2") || normalized.includes("vip") || normalized.includes("balcony")) {
    return "2nd Floor";
  }
  return "1st Floor";
}

export function mapBeOrderItemStatusToPos(status: string): OrderStatus {
  switch (status.toLowerCase()) {
    case "preparing":
      return "PREPARING";
    case "ready":
      return "READY";
    case "served":
    case "paid":
      return "SERVED";
    case "cancelled":
      return "CANCELLED";
    default:
      return "PENDING";
  }
}

export function mapBeOrderItemsToPos(items?: OrderItemDto[]): OrderItem[] {
  return (items ?? [])
    .filter((item) => !item.voided_at)
    .map((item) => ({
      id: String(item.id),
      menuId: item.menu_id ?? undefined,
      name: item.menu_name,
      category: item.station === "bar" ? "drink" : "food",
      price: Number(item.unit_price ?? 0),
      qty: Number(item.quantity ?? 1),
      thumbnail: FALLBACK_MENU_IMAGE,
      status: mapBeOrderItemStatusToPos(item.status),
      notes: item.notes ?? undefined,
    }));
}

export function mapBeTableStatusToFloorTableStatus(
  beStatus: string,
  options?: {
    isActive?: boolean;
    hasCall?: boolean;
    hasBillRequest?: boolean;
    activeOrderStatus?: string | null;
    paymentStatus?: string | null;
  },
): { status: TableStatus; statusTag?: string } {
  if (options?.isActive === false || beStatus.toLowerCase() === "inactive") {
    return { status: "BLOCKED", statusTag: "Blocked" };
  }
  const normalizedTableStatus = beStatus.toLowerCase();
  const normalizedPaymentStatus = options?.paymentStatus?.toLowerCase();
  const activeOrder = options?.activeOrderStatus?.toLowerCase();
  const hasLiveUnpaidOrder =
    Boolean(activeOrder) &&
    activeOrder !== "paid" &&
    activeOrder !== "cancelled" &&
    normalizedPaymentStatus !== "paid";

  // Paid / awaiting-clearing ALWAYS takes precedence over stale request_bill flags.
  if (normalizedTableStatus === "paid" || normalizedPaymentStatus === "paid") {
    return { status: "DIRTY", statusTag: "Lunas" };
  }
  if (options?.hasCall) {
    return { status: "CALLING", statusTag: "Calling" };
  }
  if (
    (options?.hasBillRequest && (normalizedTableStatus !== "available" || hasLiveUnpaidOrder)) ||
    normalizedTableStatus === "payment"
  ) {
    return { status: "BILLED", statusTag: "Billed" };
  }
  switch (normalizedTableStatus) {
    case "reserved":
      return { status: "RESERVED", statusTag: "Reserved" };
    case "available":
      return hasLiveUnpaidOrder
        ? { status: "OCCUPIED", statusTag: "In use" }
        : { status: "AVAILABLE" };
    case "occupied":
    case "ordering":
    case "processing":
    case "ready":
    default:
      return { status: "OCCUPIED", statusTag: "In use" };
  }
}

export function mapDiningTableToFloorTable(
  dto: DiningTableDto,
  options: {
    index: number;
    activeOrder?: OrderDto | null;
    pendingRequests?: ServiceRequestDto[];
    tableGroupId?: number | null;
  },
): FloorTable {
  const requests = (options.pendingRequests ?? []).filter(
    (req) => req.status === "pending" && req.table?.id === dto.id,
  );
  const hasCall = requests.some((req) => req.type === "call_waiter");
  const hasBillRequest = requests.some((req) => req.type === "request_bill");
  const order = options.activeOrder ?? null;

  const { status, statusTag } = mapBeTableStatusToFloorTableStatus(dto.status, {
    isActive: dto.is_active,
    hasCall,
    hasBillRequest,
    activeOrderStatus: order?.status,
    paymentStatus: order?.payment_status,
  });

  const zone = mapBeFloorZone(dto.area?.name);
  const col = options.index % 6;
  const row = Math.floor(options.index / 6) % 3;
  const posItems = mapBeOrderItemsToPos(order?.items);

  return {
    id: String(dto.id),
    beTableId: dto.id,
    activeOrderId: order?.id,
    tableGroupId: options.tableGroupId ?? null,
    number: dto.code,
    zone,
    section: dto.area?.name ?? "Main dining",
    capacity: Number(dto.capacity ?? 4),
    status,
    statusTag,
    x: typeof dto.pos_x === "number" ? dto.pos_x : 48 + col * 176,
    y: typeof dto.pos_y === "number" ? dto.pos_y : 96 + row * 160,
    shape: dto.capacity >= 6 ? "rectangle" : "square",
    orderCode: order?.code,
    guestName: order?.notes ?? undefined,
    discountPercent:
      order && order.subtotal > 0 && order.discount_amount > 0
        ? Math.round((order.discount_amount / order.subtotal) * 100)
        : 0,
    openedAt: order
      ? new Date(order.created_at).toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        })
      : undefined,
    durationMinutes: order
      ? Math.max(1, Math.round((Date.now() - new Date(order.created_at).getTime()) / 60000))
      : undefined,
    serverName: order?.opened_by?.name,
    subtotal: Number(order?.subtotal ?? 0),
    discountAmount: order ? Number(order.discount_amount ?? 0) : undefined,
    taxPercent: order ? Number(order.tax_percent ?? 0) : undefined,
    taxAmount: order ? Number(order.tax_amount ?? 0) : undefined,
    serviceChargePercent: order ? Number(order.service_charge_percent ?? 0) : undefined,
    serviceChargeAmount: order ? Number(order.service_charge_amount ?? 0) : undefined,
    roundingIncrement: order ? Number(order.rounding_increment ?? 0) : undefined,
    roundingAmount: order ? Number(order.rounding_amount ?? 0) : undefined,
    totalAmount: order ? Number(order.total_amount ?? 0) : undefined,
    paidAmount: order ? Number(order.paid_amount ?? 0) : undefined,
    remainingAmount: order ? Number(order.remaining_amount ?? order.total_amount ?? 0) : undefined,
    orders: posItems,
    hasCall,
    hasBillRequest,
  };
}

export function mapServiceRequestsToInbox(
  requests: ServiceRequestDto[],
  tablesById: Map<number, FloorZone>,
  nowMs?: number,
): InboxNotification[] {
  return requests
    .filter((req) => req.status === "pending")
    .map((req) => {
      const tableId = req.table?.id ?? 0;
      const isBill = req.type === "request_bill";
      const occurredAt = req.requested_at ?? req.created_at ?? null;
      return {
        id: `sr-${req.id}`,
        serviceRequestId: req.id,
        tableId: tableId || null,
        tableNumber: req.table?.code ?? "-",
        zone: tablesById.get(tableId) ?? "1st Floor",
        type: isBill ? "bill" : "call",
        title: isBill ? "Permintaan Bill" : "Panggilan Pelayan",
        description:
          req.notes?.trim() ||
          (isBill
            ? `Meja ${req.table?.code ?? ""} meminta tagihan kasir.`
            : `Tamu di meja ${req.table?.code ?? ""} memanggil pelayan.`),
        timeAgo: formatElapsedLabel(occurredAt, nowMs),
        occurredAt,
        primaryActionLabel: isBill ? "Proses Kasir" : "Selesaikan",
        total: req.session?.total_amount,
      };
    });
}

export function mapOperationalAlertsToInbox(
  alerts: OperationalAlertDto[],
  tablesById: Map<number, FloorZone>,
  nowMs?: number,
): InboxNotification[] {
  return (
    alerts
      // Overdue service requests are already shown in the live request cards with elapsed duration.
      .filter((alert) => alert.rule !== "service_request.overdue")
      .map((alert) => {
        const isPaidOverdue = alert.rule === "table.paid_overdue";
        return {
          id: `alert-${alert.id}`,
          alertRule: alert.rule,
          alertSeverity: alert.severity,
          tableId: alert.table_id,
          tableNumber: alert.table_code ?? "-",
          zone: alert.table_id ? (tablesById.get(alert.table_id) ?? "1st Floor") : "1st Floor",
          type: "alert",
          title: alert.title,
          description: alert.message,
          timeAgo: formatElapsedLabel(alert.occurred_at, nowMs),
          occurredAt: alert.occurred_at,
          primaryActionLabel: isPaidOverdue ? "Tutup & Bersihkan" : "Buka Meja",
        };
      })
  );
}

export function mapMenuDtosToCatalogDishes(menus: MenuDto[]): CatalogDish[] {
  return menus
    .filter((menu) => menu.is_available && !menu.is_sold_out)
    .map((menu) => ({
      id: String(menu.id),
      name: menu.name,
      category: menu.station === "bar" ? "Beverages" : "Mains",
      displayCategory: menu.category?.name ?? (menu.station === "bar" ? "Beverages" : "Mains"),
      price: Number(menu.price ?? 0),
      prepTime: menu.station === "bar" ? "5 mnt" : "15 mnt",
      imageUrl: menu.photo_url || FALLBACK_MENU_IMAGE,
    }));
}

export async function fetchPosTables(): Promise<DiningTableDto[]> {
  return apiGet<DiningTableDto[]>("/tables");
}

export async function fetchTableSummary(tableId: number | string): Promise<TableSummaryDto> {
  return apiGet<TableSummaryDto>(`/tables/${tableId}/summary`);
}

export async function openTableSession(tableId: number | string, notes?: string) {
  return apiPost<{ table: DiningTableDto; session: OrderDto }>(`/tables/${tableId}/open`, {
    notes: notes?.trim() || null,
  });
}

export async function moveTableSession(
  sourceTableId: number | string,
  targetTableId: number | string,
) {
  return apiPost<{
    table: DiningTableDto;
    target_table: DiningTableDto;
    session: OrderDto;
  }>(`/tables/${sourceTableId}/move`, {
    target_table_id: Number(targetTableId),
  });
}

export async function updateTableSessionStatus(tableId: number | string, status: string) {
  return apiPut<{ table: DiningTableDto; session: OrderDto | null; status: string }>(
    `/tables/${tableId}/status`,
    { status },
  );
}

export async function closeTableSession(tableId: number | string, reason?: string) {
  return apiPost(`/tables/${tableId}/close`, reason ? { reason } : {});
}

export async function forceCloseTableSession(
  tableId: number | string,
  reason: string,
  stepUpToken?: string,
) {
  return apiPost(`/tables/${tableId}/force-close`, {
    reason,
    ...(stepUpToken ? { step_up_token: stepUpToken } : {}),
  });
}

export async function fetchTableGroups(): Promise<TableGroupDto[]> {
  return apiGet<TableGroupDto[]>("/table-groups");
}

export async function createTableGroup(
  tableIds: Array<number | string>,
  name?: string,
): Promise<TableGroupDto> {
  return apiPost<TableGroupDto>("/table-groups", {
    table_ids: tableIds.map(Number),
    name: name?.trim() || null,
  });
}

export async function addTableToGroup(
  groupId: number | string,
  tableId: number | string,
): Promise<TableGroupDto> {
  return apiPost<TableGroupDto>(`/table-groups/${groupId}/tables`, {
    table_id: Number(tableId),
  });
}

export async function removeTableFromGroup(
  groupId: number | string,
  tableId: number | string,
): Promise<void> {
  await apiDelete(`/table-groups/${groupId}/tables/${tableId}`);
}

export async function dissolveTableGroup(groupId: number | string): Promise<TableGroupDto> {
  return apiPost<TableGroupDto>(`/table-groups/${groupId}/dissolve`);
}

export async function fetchOrders(params?: {
  status?: string;
  station?: "kitchen" | "bar";
  dining_table_id?: number;
  active?: boolean;
  search?: string;
  per_page?: number;
}): Promise<OrderDto[]> {
  // Laravel 'boolean' validation rule accepts 1/0, rejecting literal "true"/"false" query strings.
  const queryParams = params
    ? {
        ...params,
        ...(params.active !== undefined ? { active: params.active ? 1 : 0 } : {}),
      }
    : undefined;
  return apiGet<OrderDto[]>("/orders", { params: queryParams });
}

export async function fetchOrderDetail(orderId: number | string): Promise<OrderDto> {
  return apiGet<OrderDto>(`/orders/${orderId}`);
}

export async function createOrder(payload: {
  dining_table_id: number;
  notes?: string | null;
  items: Array<{ menu_id: number; quantity: number; notes?: string | null }>;
}): Promise<OrderDto> {
  const data = await apiPost<{ order: OrderDto }>("/orders", payload, withIdempotency());
  return data.order;
}

export async function addOrderItems(
  orderId: number | string,
  items: Array<{ menu_id: number; quantity: number; notes?: string | null }>,
): Promise<OrderDto> {
  const data = await apiPost<{ order: OrderDto }>(
    `/orders/${orderId}/items`,
    { items },
    withIdempotency(),
  );
  return data.order;
}

export async function updateOrderStatus(
  orderId: number | string,
  status: "preparing" | "ready" | "served",
): Promise<OrderDto> {
  const data = await apiPatch<{ order: OrderDto }>(`/orders/${orderId}/status`, { status });
  return data.order;
}

export async function cancelOrder(
  orderId: number | string,
  reason: string,
  stepUpToken?: string,
): Promise<OrderDto> {
  const data = await apiPost<{ order: OrderDto; audit_log_id: number }>(
    `/orders/${orderId}/cancel`,
    {
      reason,
      ...(stepUpToken ? { step_up_token: stepUpToken } : {}),
    },
  );
  return data.order;
}

export async function voidOrderItem(payload: {
  order_id: number;
  item_id?: number;
  item_name?: string;
  reason: string;
}): Promise<{ order: OrderDto }> {
  return apiPost<{ order: OrderDto }>("/actions/void", payload);
}

export async function applyOrderDiscount(payload: {
  order_id: number;
  discount_amount: number;
  reason: string;
  step_up_token?: string;
}): Promise<{ order: OrderDto; discount_amount: number }> {
  return apiPost<{ order: OrderDto; discount_amount: number }>("/actions/discount", payload);
}

export async function fetchServiceRequests(params?: {
  type?: "call_waiter" | "request_bill";
  status?: "pending" | "completed" | "cancelled";
  dining_table_id?: number;
}): Promise<ServiceRequestDto[]> {
  return apiGet<ServiceRequestDto[]>("/service-requests", { params });
}

export async function updateServiceRequestStatus(
  requestId: number | string,
  status: "completed" | "cancelled",
  resolutionNotes?: string,
): Promise<ServiceRequestDto> {
  return apiPatch<ServiceRequestDto>(`/service-requests/${requestId}`, {
    status,
    resolution_notes: resolutionNotes ?? null,
  });
}

// ---------------------------------------------------------------------------
// Payments, Bill Splits & Cashier Inbox (Wave 4A)
// ---------------------------------------------------------------------------

export type ManualPaymentMethod = "cash" | "card" | "transfer" | "ewallet" | "other";

export interface PaymentDto {
  id: number;
  order_id: number;
  bill_split_id: number | null;
  provider: string;
  method: string;
  status: "pending" | "paid" | "failed" | "expired" | "refunded" | string;
  status_label: string;
  amount: number;
  currency: string;
  reference: string | null;
  notes: string | null;
  recorded_by: number | null;
  qr_string: string | null;
  qr_url: string | null;
  expires_at: string | null;
  paid_at: string | null;
  refunded_at: string | null;
  refund_reason: string | null;
  failed_at: string | null;
  failure_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderPaymentsSummaryDto {
  order_id: number;
  order_code: string;
  payment_status: string;
  payment_status_label: string;
  total_amount: number;
  paid_amount: number;
  remaining_amount: number;
  latest_payment: PaymentDto | null;
  payments: PaymentDto[];
}

export interface BillSplitItemDto {
  id: number;
  order_item_id: number;
  quantity: number;
  unit_price: number;
  line_total: number;
}

export interface BillSplitDto {
  id: number;
  order_id: number;
  type: "item" | "person";
  label: string;
  subtotal: number;
  service_charge_amount: number;
  tax_amount: number;
  rounding_amount: number;
  total_amount: number;
  paid_amount: number;
  remaining_amount: number;
  status: string;
  items?: BillSplitItemDto[];
}

export interface BillSplitSummaryDto {
  order_id: number;
  order_code: string;
  splits: BillSplitDto[];
  total_amount?: number;
  allocated_amount?: number;
  unallocated_amount?: number;
}

export function mapUiPaymentMethodToBe(
  method: string,
): { kind: "qris" } | { kind: "manual"; manualMethod: ManualPaymentMethod } {
  const normalized = method.toLowerCase();
  if (normalized === "qris") return { kind: "qris" };
  if (normalized === "card" || normalized === "edc") {
    return { kind: "manual", manualMethod: "card" };
  }
  if (normalized === "ewallet") return { kind: "manual", manualMethod: "ewallet" };
  if (normalized === "transfer" || normalized === "lainnya") {
    return { kind: "manual", manualMethod: "transfer" };
  }
  return { kind: "manual", manualMethod: "cash" };
}

export async function fetchCashierInbox(): Promise<ServiceRequestDto[]> {
  return apiGet<ServiceRequestDto[]>("/cashier/inbox");
}

export async function fetchOrderPayments(
  orderId: number | string,
): Promise<OrderPaymentsSummaryDto> {
  return apiGet<OrderPaymentsSummaryDto>(`/orders/${orderId}/payments`);
}

export async function createQrisPayment(
  orderId: number | string,
  billSplitId?: number | null,
): Promise<{ order: OrderDto; payment: PaymentDto }> {
  return apiPost<{ order: OrderDto; payment: PaymentDto }>(
    `/orders/${orderId}/payments/qris`,
    billSplitId ? { bill_split_id: billSplitId } : {},
    withIdempotency(),
  );
}

export async function recordManualPayment(
  orderId: number | string,
  payload: {
    amount: number;
    method: ManualPaymentMethod;
    bill_split_id?: number | null;
    reference?: string | null;
    notes?: string | null;
  },
): Promise<{ order: OrderDto; payment: PaymentDto }> {
  return apiPost<{ order: OrderDto; payment: PaymentDto }>(
    `/orders/${orderId}/payments/manual`,
    payload,
    withIdempotency(),
  );
}

export async function refundOrderPayment(
  orderId: number | string,
  reason: string,
): Promise<{ order: OrderDto; payment: PaymentDto; audit_log_id: number }> {
  return apiPost<{ order: OrderDto; payment: PaymentDto; audit_log_id: number }>(
    `/orders/${orderId}/payments/refund`,
    { reason },
    withIdempotency(),
  );
}

export async function fetchBillSplits(orderId: number | string): Promise<BillSplitSummaryDto> {
  return apiGet<BillSplitSummaryDto>(`/orders/${orderId}/bill-splits`);
}

export async function createBillSplits(
  orderId: number | string,
  payload:
    | {
        type: "person";
        person_count: number;
        labels?: string[];
      }
    | {
        type: "item";
        splits: Array<{
          label: string;
          items: Array<{ order_item_id: number; quantity: number }>;
        }>;
      },
): Promise<BillSplitSummaryDto> {
  return apiPost<BillSplitSummaryDto>(`/orders/${orderId}/bill-splits`, payload, withIdempotency());
}

export async function deleteBillSplits(orderId: number | string): Promise<void> {
  await apiDelete(`/orders/${orderId}/bill-splits`, withIdempotency());
}
