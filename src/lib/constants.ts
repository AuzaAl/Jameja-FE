/**
 * Domain constants for JaMeja.
 *
 * State machines (source: CHEAT-SHEET-UI.md):
 *   Order   : NEW → PREPARING → READY → SERVED  (+ CANCELLED)
 *   Payment : UNPAID → PAYMENT_PENDING → PAID    (+ PAYMENT_FAILED)
 *   Table   : Available → Occupied → Ordering → Preparing → Ready → Payment
 *
 * Status colours are consumed by the shared <StatusBadge /> so every page
 * (customer, kasir, waiter, kitchen) renders the same label + colour.
 */

// ---------------------------------------------------------------------------
// Order status
// ---------------------------------------------------------------------------

export const ORDER_STATUS = {
  NEW: "NEW",
  PREPARING: "PREPARING",
  READY: "READY",
  SERVED: "SERVED",
  CANCELLED: "CANCELLED",
} as const;

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  NEW: "Baru",
  PREPARING: "Diproses",
  READY: "Siap",
  SERVED: "Disajikan",
  CANCELLED: "Dibatalkan",
};

// ---------------------------------------------------------------------------
// Payment status
// ---------------------------------------------------------------------------

export const PAYMENT_STATUS = {
  UNPAID: "UNPAID",
  PAYMENT_PENDING: "PAYMENT_PENDING",
  PAID: "PAID",
  PAYMENT_FAILED: "PAYMENT_FAILED",
} as const;

export type PaymentStatus = (typeof PAYMENT_STATUS)[keyof typeof PAYMENT_STATUS];

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  UNPAID: "Belum dibayar",
  PAYMENT_PENDING: "Menunggu pembayaran",
  PAID: "Sudah dibayar",
  PAYMENT_FAILED: "Pembayaran gagal",
};

// ---------------------------------------------------------------------------
// Table status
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

export const TABLE_STATUS_LABEL: Record<TableStatus, string> = {
  AVAILABLE: "Kosong",
  OCCUPIED: "Terisi",
  ORDERING: "Memesan",
  PREPARING: "Diproses",
  READY: "Siap",
  PAYMENT: "Pembayaran",
  CLEANING: "Dibersihkan",
};

// ---------------------------------------------------------------------------
// Roles (source: STACK.md — Spatie Permission on the backend)
// ---------------------------------------------------------------------------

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
  waiter: "/pos",
  kitchen: "/kitchen",
  bar: "/kitchen",
};

// ---------------------------------------------------------------------------
// Order source (3 entry points → 1 table session)
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Order type
// ---------------------------------------------------------------------------

export const ORDER_TYPE = {
  DINE_IN: "DINE_IN",
  TAKEAWAY: "TAKEAWAY",
} as const;

export type OrderType = (typeof ORDER_TYPE)[keyof typeof ORDER_TYPE];

export const ORDER_TYPE_LABEL: Record<OrderType, string> = {
  DINE_IN: "Makan di tempat",
  TAKEAWAY: "Bawa pulang",
};
