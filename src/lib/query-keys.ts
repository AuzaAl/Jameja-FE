/**
 * Centralised TanStack Query keys.
 *
 * Keeping keys in one place prevents cache-key typos and makes invalidation
 * from Reverb/Echo events explicit and greppable.
 *
 * Usage:
 *   queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
 *   queryClient.invalidateQueries({ queryKey: queryKeys.orders.detail(id) });
 */
export const queryKeys = {
  // --- Auth ---------------------------------------------------------------
  auth: {
    all: ["auth"] as const,
    me: () => [...queryKeys.auth.all, "me"] as const,
  },

  // --- Outlets & Shifts ---------------------------------------------------
  outlets: {
    all: ["outlets"] as const,
    list: () => [...queryKeys.outlets.all, "list"] as const,
  },

  shifts: {
    all: ["shifts"] as const,
    active: () => [...queryKeys.shifts.all, "active"] as const,
    list: (params?: Record<string, unknown>) =>
      [...queryKeys.shifts.all, "list", params ?? {}] as const,
    detail: (shiftId: string | number) => [...queryKeys.shifts.all, "detail", shiftId] as const,
  },

  // --- Customer (QR) ------------------------------------------------------
  menu: {
    all: ["menu"] as const,
    list: (params?: { category?: string; search?: string }) =>
      [...queryKeys.menu.all, "list", params ?? {}] as const,
    detail: (itemId: string | number) => [...queryKeys.menu.all, "detail", itemId] as const,
    categories: () => [...queryKeys.menu.all, "categories"] as const,
    stations: () => [...queryKeys.menu.all, "stations"] as const,
  },

  // --- Table sessions (server-owned cart / bill) --------------------------
  tableSession: {
    all: ["table-session"] as const,
    byTable: (tableId: string | number) =>
      [...queryKeys.tableSession.all, "by-table", tableId] as const,
    byQrToken: (token: string) => [...queryKeys.tableSession.all, "by-qr", token] as const,
    bill: (sessionId: string | number) =>
      [...queryKeys.tableSession.all, "bill", sessionId] as const,
  },

  // --- Tables -------------------------------------------------------------
  tables: {
    all: ["tables"] as const,
    list: (params?: { areaId?: string | number }) =>
      [...queryKeys.tables.all, "list", params ?? {}] as const,
    areas: () => [...queryKeys.tables.all, "areas"] as const,
    groups: () => [...queryKeys.tables.all, "groups"] as const,
    summary: (tableId: string | number) => [...queryKeys.tables.all, "summary", tableId] as const,
    detail: (tableId: string | number) => [...queryKeys.tables.all, "detail", tableId] as const,
    qr: (tableId: string | number) => [...queryKeys.tables.all, "qr", tableId] as const,
  },

  // --- Orders -------------------------------------------------------------
  orders: {
    all: ["orders"] as const,
    list: (params?: Record<string, unknown>) =>
      [...queryKeys.orders.all, "list", params ?? {}] as const,
    detail: (orderId: string | number) => [...queryKeys.orders.all, "detail", orderId] as const,
    bySession: (sessionId: string | number) =>
      [...queryKeys.orders.all, "by-session", sessionId] as const,
    /** Kitchen/Bar display board. */
    byStation: (station: string, status?: string) =>
      [...queryKeys.orders.all, "by-station", station, status ?? "all"] as const,
  },

  // --- Payments -----------------------------------------------------------
  payments: {
    all: ["payments"] as const,
    detail: (paymentId: string | number) =>
      [...queryKeys.payments.all, "detail", paymentId] as const,
    methods: () => [...queryKeys.payments.all, "methods"] as const,
  },

  // --- Staff / admin ------------------------------------------------------
  users: {
    all: ["users"] as const,
    list: (params?: Record<string, unknown>) =>
      [...queryKeys.users.all, "list", params ?? {}] as const,
    roles: () => [...queryKeys.users.all, "roles"] as const,
    roleMatrix: () => [...queryKeys.users.all, "role-matrix"] as const,
    detail: (userId: string | number) => [...queryKeys.users.all, "detail", userId] as const,
  },

  transactions: {
    all: ["transactions"] as const,
    list: (params?: Record<string, unknown>) =>
      [...queryKeys.transactions.all, "list", params ?? {}] as const,
    detail: (id: string | number) => [...queryKeys.transactions.all, "detail", id] as const,
  },

  reports: {
    all: ["reports"] as const,
    sales: (params?: Record<string, unknown>) =>
      [...queryKeys.reports.all, "sales", params ?? {}] as const,
  },

  // --- Notifications / requests -------------------------------------------
  notifications: {
    all: ["notifications"] as const,
    list: () => [...queryKeys.notifications.all, "list"] as const,
    unreadCount: () => [...queryKeys.notifications.all, "unread-count"] as const,
  },

  customerRequests: {
    all: ["customer-requests"] as const,
    list: (params?: { status?: string }) =>
      [...queryKeys.customerRequests.all, "list", params ?? {}] as const,
  },

  alerts: {
    all: ["operational-alerts"] as const,
    list: (audience?: "all" | "cashier" | "waiter" | "supervisor") =>
      [...queryKeys.alerts.all, "list", audience ?? "default"] as const,
  },

  // --- Settings -----------------------------------------------------------
  settings: {
    all: ["settings"] as const,
    outlet: () => [...queryKeys.settings.all, "outlet"] as const,
    operational: () => [...queryKeys.settings.all, "operational"] as const,
  },
} as const;
