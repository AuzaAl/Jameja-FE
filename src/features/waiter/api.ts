import { useQuery } from "@tanstack/react-query";
import { inferAreaGroup, type DiningTableDto } from "@/features/admin/meja/api";
import { resolveMenuImageUrl, type MenuDto } from "@/features/admin/menu/api";
import {
  fetchOrders,
  fetchPosTables,
  fetchServiceRequests,
  type OrderDto,
  type ServiceRequestDto,
} from "@/features/pos/api";
import {
  computeElapsedMinutes,
  formatElapsedLabel,
  useOperationalAlerts,
} from "@/features/pos/hooks/use-operational-alerts";
import { queryKeys } from "@/lib/query-keys";
import type {
  WaiterActiveTableOption,
  WaiterGuestCall,
  WaiterMenuItem,
  WaiterReadyTicket,
  WaiterTableCardData,
  WaiterTableStatus,
} from "./types";

export function formatShortPriceIdr(price: number): string {
  if (price >= 1000) {
    return `Rp ${Math.round(price / 1000)}rb`;
  }
  return `Rp ${Math.round(price).toLocaleString("id-ID")}`;
}

export function mapDiningTableToWaiterCard(
  dto: DiningTableDto,
  options?: {
    activeOrder?: OrderDto | null;
    pendingRequests?: ServiceRequestDto[];
    nowMs?: number;
  },
): WaiterTableCardData {
  const requests = (options?.pendingRequests ?? []).filter(
    (r) => r.status === "pending" && r.table?.id === dto.id,
  );
  const hasCall = requests.some((r) => r.type === "call_waiter");
  const hasBillRequest = requests.some((r) => r.type === "request_bill");
  const activeOrder = options?.activeOrder ?? null;
  const rawTableStatus = dto.status.toLowerCase();
  const orderStatus = activeOrder?.status.toLowerCase();

  let status: WaiterTableStatus = "available";
  let statusLabel = "Kosong · Available";
  let actionLabel = "Open Table";
  let actionVariant: "primary" | "secondary" = "secondary";

  const durationMin = activeOrder
    ? Math.max(
        1,
        Math.round(
          ((options?.nowMs ?? Date.now()) - new Date(activeOrder.created_at).getTime()) / 60000,
        ),
      )
    : undefined;

  const isOrderPaid =
    rawTableStatus === "paid" || activeOrder?.payment_status.toLowerCase() === "paid";

  if (isOrderPaid) {
    status = "dirty";
    const paidElapsed = computeElapsedMinutes(
      dto.status_changed_at ?? dto.updated_at,
      options?.nowMs,
    );
    statusLabel =
      paidElapsed > 0 ? `Lunas ${paidElapsed} mnt, perlu bersih` : "Lunas, perlu dibersihkan";
    actionLabel = "Tandai Bersih";
    actionVariant = paidElapsed >= 5 ? "primary" : "secondary";
  } else if (hasCall) {
    status = "calling";
    statusLabel = "Panggilan Tamu";
    actionLabel = "Lihat Panggilan";
    actionVariant = "primary";
  } else if (orderStatus === "ready" || rawTableStatus === "ready") {
    status = "ready";
    statusLabel = "Siap Diantar";
    actionLabel = "Antar Sekarang";
    actionVariant = "primary";
  } else if (hasBillRequest || rawTableStatus === "payment") {
    status = "billed";
    statusLabel = "Minta Tagihan";
    actionLabel = "Proses Bill";
    actionVariant = "primary";
  } else if (rawTableStatus !== "available") {
    status = "occupied";
    statusLabel = durationMin ? `${durationMin} mnt · Occupied` : dto.status_label || "Occupied";
    actionLabel = "+ Order";
    actionVariant = "secondary";
  }

  return {
    id: String(dto.id),
    code: dto.code,
    floor: inferAreaGroup(dto.area?.name),
    status,
    statusLabel,
    actionLabel,
    actionVariant,
    guestCount: dto.capacity,
    durationMin,
  };
}

export function mapMenuDtoToWaiterItem(dto: MenuDto): WaiterMenuItem {
  const isBar = dto.station === "bar";
  const categoryName = dto.category?.name ?? "";
  let category: WaiterMenuItem["category"] = "Mains";
  if (isBar) category = "Drinks";
  else if (
    categoryName.toLowerCase().includes("bread") ||
    categoryName.toLowerCase().includes("naan")
  ) {
    category = "Breads";
  }

  return {
    id: String(dto.id),
    name: dto.name,
    detailName: dto.name,
    category,
    subLabel: categoryName || (isBar ? "Minuman" : "Hidangan"),
    prepTime: isBar ? "5 mnt" : "15 mnt",
    priceRp: Number(dto.price ?? 0),
    priceShort: formatShortPriceIdr(Number(dto.price ?? 0)),
    imageUrl: resolveMenuImageUrl(dto, dto.station, dto.id),
    station: dto.station_label || (isBar ? "Bar" : "Dapur"),
    allergenNote: dto.description?.trim() || "Tidak ada catatan alergen khusus.",
  };
}

export function mapOrdersToWaiterReadyTickets(orders: OrderDto[]): WaiterReadyTicket[] {
  return orders
    .filter((ord) => ord.status.toLowerCase() === "ready")
    .map((ord) => {
      const items = (ord.items ?? []).filter((item) => !item.voided_at);
      const hasKitchen = items.some((i) => i.station === "kitchen");
      const elapsedMinutes = computeElapsedMinutes(ord.status_changed_at ?? ord.updated_at);

      return {
        id: String(ord.id),
        tableCode: ord.dining_table?.code ?? ord.code,
        station: hasKitchen ? "Kitchen Station" : "Bar Station",
        elapsed: elapsedMinutes > 0 ? `${elapsedMinutes} mnt` : "Baru saja",
        elapsedMinutes,
        itemsSummary:
          items.map((item) => `${item.quantity}x ${item.menu_name}`).join(", ") || ord.code,
      };
    });
}

export function mapServiceRequestsToWaiterCalls(
  requests: ServiceRequestDto[],
  nowMs?: number,
): WaiterGuestCall[] {
  return requests
    .filter((req) => req.status === "pending")
    .map((req) => {
      const requestedAt = req.requested_at ?? req.created_at ?? null;
      const count = req.request_count ?? 1;
      const receivedLabel = requestedAt
        ? count > 1
          ? `Menunggu ${formatElapsedLabel(requestedAt, nowMs)}, ${count}x panggilan`
          : `Menunggu ${formatElapsedLabel(requestedAt, nowMs)}`
        : `${count}x permintaan aktif`;
      return {
        id: String(req.id),
        tableCode: req.table?.code ?? "-",
        status: "waiting",
        title:
          req.type === "request_bill"
            ? req.notes?.trim() || "Tamu meminta tagihan (Bill)"
            : req.notes?.trim() || "Tamu memanggil pelayan",
        receivedLabel,
        requestedAt,
      };
    });
}

export function mapTablesToActiveWaiterOptions(
  tables: DiningTableDto[],
): WaiterActiveTableOption[] {
  return tables
    .filter((t) => t.is_active)
    .map((t) => ({
      code: t.code,
      guests: t.capacity,
      meta: `${t.area?.name ?? "Main"} · ${t.status_label ?? t.status}`,
    }));
}

export function useWaiterData() {
  const tablesQuery = useQuery({
    queryKey: queryKeys.tables.list(),
    queryFn: fetchPosTables,
  });
  const ordersQuery = useQuery({
    queryKey: queryKeys.orders.list({ active: true }),
    queryFn: () => fetchOrders({ active: true, per_page: 100 }),
  });
  const requestsQuery = useQuery({
    queryKey: queryKeys.customerRequests.list({ status: "pending" }),
    queryFn: () => fetchServiceRequests({ status: "pending" }),
  });
  const alertsQuery = useOperationalAlerts({ audience: "waiter" });

  const readyTickets = mapOrdersToWaiterReadyTickets(ordersQuery.data ?? []);
  const calls = mapServiceRequestsToWaiterCalls(requestsQuery.data ?? []);
  const alerts = (alertsQuery.data ?? []).filter((a) => a.rule !== "service_request.overdue");

  return {
    tablesQuery,
    ordersQuery,
    requestsQuery,
    alertsQuery,
    alerts,
    readyTickets,
    calls,
    readyCount: readyTickets.length,
    callCount: calls.length + alerts.length,
  };
}
