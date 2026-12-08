/**
 * Domain constants & BE ↔ FE mappers for JaMeja.
 *
 * UI state badges consume uppercase keys (`NEW`, `PREPARING`, ...), while
 * Jameja-BE enums use lowercase snake_case (`new`, `preparing`, `partially_paid`, ...).
 * Both sets and explicit mappers live here so UI screens never silently mismatch BE data.
 */

// ---------------------------------------------------------------------------
// Order status (UI + BE canonical)
// ---------------------------------------------------------------------------

export const ORDER_STATUS = {
  NEW: "NEW",
  PREPARING: "PREPARING",
  READY: "READY",
  SERVED: "SERVED",
  CANCELLED: "CANCELLED",
} as const;

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];

export const BE_ORDER_STATUS = {
  NEW: "new",
  PREPARING: "preparing",
  READY: "ready",
  SERVED: "served",
  PAID: "paid",
  CANCELLED: "cancelled",
} as const;

export type BeOrderStatus = (typeof BE_ORDER_STATUS)[keyof typeof BE_ORDER_STATUS];

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  NEW: "Baru",
  PREPARING: "Diproses",
  READY: "Siap",
  SERVED: "Disajikan",
  CANCELLED: "Dibatalkan",
};

export const BE_ORDER_STATUS_LABEL: Record<BeOrderStatus, string> = {
  new: "Pesanan Baru",
  preparing: "Sedang Disiapkan",
  ready: "Siap Disajikan",
  served: "Sudah Disajikan",
  paid: "Selesai / Dibayar",
  cancelled: "Dibatalkan",
};

export function mapBeOrderStatusToUi(status: BeOrderStatus | string): OrderStatus {
  switch (status.toLowerCase()) {
    case "new":
      return ORDER_STATUS.NEW;
    case "preparing":
      return ORDER_STATUS.PREPARING;
    case "ready":
      return ORDER_STATUS.READY;
    case "served":
    case "paid":
      return ORDER_STATUS.SERVED;
    case "cancelled":
      return ORDER_STATUS.CANCELLED;
    default:
      return ORDER_STATUS.NEW;
  }
}

// ---------------------------------------------------------------------------
// Payment status (UI + BE canonical)
// ---------------------------------------------------------------------------

export const PAYMENT_STATUS = {
  UNPAID: "UNPAID",
  PAYMENT_PENDING: "PAYMENT_PENDING",
  PAID: "PAID",
  PAYMENT_FAILED: "PAYMENT_FAILED",
} as const;

export type PaymentStatus = (typeof PAYMENT_STATUS)[keyof typeof PAYMENT_STATUS];

export const BE_PAYMENT_STATUS = {
  UNPAID: "unpaid",
  PENDING: "pending",
  PARTIALLY_PAID: "partially_paid",
  PAID: "paid",
  REFUNDED: "refunded",
  FAILED: "failed",
} as const;

export type BePaymentStatus = (typeof BE_PAYMENT_STATUS)[keyof typeof BE_PAYMENT_STATUS];

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  UNPAID: "Belum dibayar",
  PAYMENT_PENDING: "Menunggu pembayaran",
  PAID: "Sudah dibayar",
  PAYMENT_FAILED: "Pembayaran gagal",
};

export const BE_PAYMENT_STATUS_LABEL: Record<BePaymentStatus, string> = {
  unpaid: "Belum Dibayar",
  pending: "Menunggu Pembayaran",
  partially_paid: "Dibayar Sebagian",
  paid: "Lunas",
  refunded: "Dikembalikan",
  failed: "Gagal / Kedaluwarsa",
};

export function mapBePaymentStatusToUi(status: BePaymentStatus | string): PaymentStatus {
  switch (status.toLowerCase()) {
    case "pending":
    case "partially_paid":
    case "payment_pending":
      return PAYMENT_STATUS.PAYMENT_PENDING;
    case "paid":
      return PAYMENT_STATUS.PAID;
    case "failed":
    case "refunded":
    case "payment_failed":
      return PAYMENT_STATUS.PAYMENT_FAILED;
    default:
      return PAYMENT_STATUS.UNPAID;
  }
}

// ---------------------------------------------------------------------------
// Table status (UI + BE DiningTableStatus canonical)
// ---------------------------------------------------------------------------

export const TABLE_STATUS = {
  AVAILABLE: "AVAILABLE",
  OCCUPIED: "OCCUPIED",
  ORDERING: "ORDERING",
  PREPARING: "PREPARING",
  READY: "READY",
  PAYMENT: "PAYMENT",
  CLEANING: "CLEANING",
} as const;

export type TableStatus = (typeof TABLE_STATUS)[keyof typeof TABLE_STATUS];

export const BE_TABLE_STATUS = {
  AVAILABLE: "available",
  OCCUPIED: "occupied",
  ORDERING: "ordering",
  PROCESSING: "processing",
  READY: "ready",
  PAYMENT: "payment",
  PAID: "paid",
  RESERVED: "reserved",
  INACTIVE: "inactive",
} as const;

export type BeTableStatus = (typeof BE_TABLE_STATUS)[keyof typeof BE_TABLE_STATUS];

export const TABLE_STATUS_LABEL: Record<TableStatus, string> = {
  AVAILABLE: "Kosong",
  OCCUPIED: "Terisi",
  ORDERING: "Memesan",
  PREPARING: "Diproses",
  READY: "Siap",
  PAYMENT: "Pembayaran",
  CLEANING: "Dibersihkan",
};

export const BE_TABLE_STATUS_LABEL: Record<BeTableStatus, string> = {
  available: "Tersedia",
  occupied: "Terisi",
  ordering: "Memesan",
  processing: "Diproses",
  ready: "Siap",
  payment: "Pembayaran",
  paid: "Sudah Dibayar, Belum Ditutup",
  reserved: "Dipesan",
  inactive: "Nonaktif",
};

export function mapBeTableStatusToUi(status: BeTableStatus | string): TableStatus {
  switch (status.toLowerCase()) {
    case "occupied":
    case "reserved":
      return TABLE_STATUS.OCCUPIED;
    case "ordering":
      return TABLE_STATUS.ORDERING;
    case "processing":
    case "preparing":
      return TABLE_STATUS.PREPARING;
    case "ready":
      return TABLE_STATUS.READY;
    case "payment":
      return TABLE_STATUS.PAYMENT;
    case "paid":
    case "cleaning":
      return TABLE_STATUS.CLEANING;
    default:
      return TABLE_STATUS.AVAILABLE;
  }
}

// ---------------------------------------------------------------------------
// Roles (BE Role enum: admin, kasir, waiter, kitchen, bar + FE future: owner, supervisor)
// ---------------------------------------------------------------------------

export const BE_ROLES = {
  ADMIN: "admin",
  KASIR: "kasir",
  WAITER: "waiter",
  KITCHEN: "kitchen",
  BAR: "bar",
} as const;

export type BeRole = (typeof BE_ROLES)[keyof typeof BE_ROLES];

export const ROLES = {
  OWNER: "owner",
  ADMIN: "admin",
  SUPERVISOR: "supervisor",
  KASIR: "kasir",
  WAITER: "waiter",
  KITCHEN: "kitchen",
  BAR: "bar",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const ROLE_LABEL: Record<Role, string> = {
  owner: "Owner",
  admin: "Admin",
  supervisor: "Supervisor",
  kasir: "Kasir",
  waiter: "Waiter",
  kitchen: "Kitchen",
  bar: "Bar",
};

/** Default landing route for each role after login. */
export const ROLE_HOME: Record<Role, string> = {
  owner: "/admin",
  admin: "/admin",
  supervisor: "/supervisor",
  kasir: "/pos",
  waiter: "/waiter",
  kitchen: "/kitchen",
  bar: "/bar",
};

export function normalizeRole(input: string | string[] | undefined): Role {
  const raw = Array.isArray(input) ? input[0] : input;
  const candidate = (raw ?? "").toLowerCase();
  if (candidate in ROLE_HOME) {
    return candidate as Role;
  }
  return ROLES.KASIR;
}

// ---------------------------------------------------------------------------
// Stations, Service Requests & Order Sources (BE canonical)
// ---------------------------------------------------------------------------

export const BE_STATION = {
  KITCHEN: "kitchen",
  BAR: "bar",
} as const;

export type BeStation = (typeof BE_STATION)[keyof typeof BE_STATION];

export const BE_SERVICE_REQUEST_TYPE = {
  CALL_WAITER: "call_waiter",
  REQUEST_BILL: "request_bill",
} as const;

export type BeServiceRequestType =
  (typeof BE_SERVICE_REQUEST_TYPE)[keyof typeof BE_SERVICE_REQUEST_TYPE];

export const BE_SERVICE_REQUEST_STATUS = {
  PENDING: "pending",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
} as const;

export type BeServiceRequestStatus =
  (typeof BE_SERVICE_REQUEST_STATUS)[keyof typeof BE_SERVICE_REQUEST_STATUS];

export const ORDER_SOURCE = {
  CUSTOMER_QR: "CUSTOMER_QR",
  KASIR: "KASIR",
  WAITER: "WAITER",
} as const;

export type OrderSource = (typeof ORDER_SOURCE)[keyof typeof ORDER_SOURCE];

export const ORDER_SOURCE_LABEL: Record<OrderSource, string> = {
  CUSTOMER_QR: "QR Pelanggan",
  KASIR: "Kasir",
  WAITER: "Waiter",
};

export const ORDER_TYPE = {
  DINE_IN: "DINE_IN",
  TAKEAWAY: "TAKEAWAY",
} as const;

export type OrderType = (typeof ORDER_TYPE)[keyof typeof ORDER_TYPE];

export const ORDER_TYPE_LABEL: Record<OrderType, string> = {
  DINE_IN: "Makan di tempat",
  TAKEAWAY: "Bawa pulang",
};
