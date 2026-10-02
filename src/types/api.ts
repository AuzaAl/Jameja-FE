/**
 * Shared API types.
 *
 * `api.generated.ts` is produced from the backend's OpenAPI document
 * (Scramble) via `pnpm api:types`. Prefer generated types there; the
 * hand-written types below cover the resource shapes the UI relies on before
 * generation runs and act as a stable contract during development.
 */

import type {
  OrderSource,
  OrderStatus,
  OrderType,
  PaymentStatus,
  Role,
  TableStatus,
} from "@/lib/constants";

// --- Pagination ------------------------------------------------------------

export interface Paginated<T> {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
  links?: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
}

// --- Menu ------------------------------------------------------------------

export interface Category {
  id: number;
  name: string;
  slug: string;
  sort_order: number;
  is_active: boolean;
}

export interface MenuItem {
  id: number;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  category_id: number;
  category?: Category;
  station: string | null;
  is_available: boolean;
  /** Set when the kitchen marks the item as sold out for the day. */
  is_sold_out: boolean;
}

// --- Tables ----------------------------------------------------------------

export interface Table {
  id: number;
  name: string;
  area: string | null;
  capacity: number | null;
  status: TableStatus;
  /** Active table session id, when the table is occupied. */
  active_session_id: number | null;
  qr_token: string | null;
}

// --- Table session ---------------------------------------------------------

export interface TableSession {
  id: number;
  table_id: number;
  table?: Table;
  status: "OPEN" | "PAYMENT_PENDING" | "PAID" | "CLOSED";
  payment_status: PaymentStatus;
  opened_at: string;
  closed_at: string | null;
  guest_count: number | null;
  subtotal: number;
  tax: number;
  service_charge: number;
  total: number;
}

export interface TableSessionItem {
  id: number;
  menu_item_id: number;
  menu_item?: MenuItem;
  name: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  notes: string | null;
  status: OrderStatus;
}

// --- Orders ----------------------------------------------------------------

export interface Order {
  id: number;
  code: string;
  table_session_id: number | null;
  table_id: number | null;
  source: OrderSource;
  type: OrderType;
  status: OrderStatus;
  station: string | null;
  items: TableSessionItem[];
  notes: string | null;
  total: number;
  created_at: string;
  updated_at: string;
}

// --- Payments --------------------------------------------------------------

export interface Payment {
  id: number;
  table_session_id: number;
  method: string;
  status: PaymentStatus;
  amount: number;
  /** Gateway reference (Midtrans/Xendit). */
  reference: string | null;
  paid_at: string | null;
}

// --- Users -----------------------------------------------------------------

export interface StaffUser {
  id: number;
  name: string;
  email: string;
  role: Role;
  outlet_id: number | null;
  is_active: boolean;
}

// --- Notifications / requests ---------------------------------------------

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  body: string | null;
  read_at: string | null;
  created_at: string;
}

export interface CustomerRequest {
  id: number;
  table_id: number;
  type: "CALL_WAITER" | "REQUEST_BILL" | "OTHER";
  status: "OPEN" | "HANDLED";
  created_at: string;
}
