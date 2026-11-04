import type { TableStatus } from "@/lib/constants";

export interface OrderItem {
  id: string;
  name: string;
  qty: number;
  price: number;
  notes?: string;
  status: "NEW" | "PREPARING" | "READY" | "SERVED";
}

export interface FloorTable {
  id: string;
  number: string;
  capacity: number;
  zone: "indoor" | "outdoor" | "vip";
  status: TableStatus;
  guestCount?: number;
  openedAt?: string;
  durationMinutes?: number;
  orders: OrderItem[];
  subtotal: number;
  hasCall?: boolean;
  hasBillRequest?: boolean;
}

export type ZoneFilter = "all" | "indoor" | "outdoor" | "vip";
