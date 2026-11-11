export type KdsFulfillmentType = "Dine-in" | "Takeaway" | "Online";
export type KdsStation = "Hot Line" | "Cold Station" | "Grill";
export type KdsStatus = "new" | "preparing" | "ready" | "served";

export interface KdsOrderItem {
  name: string;
  qty: number;
  modifier?: string;
}

export interface KdsOrder {
  id: string; // e.g. "8421"
  orderNumber: string; // "Order #8421"
  type: KdsFulfillmentType;
  source: string; // "Meja T-4 · Dine-in", "GoFood · Online", "Takeaway · Bungkus", etc.
  station: KdsStation;
  status: KdsStatus;
  items: KdsOrderItem[];
  elapsedSeconds: number; // For timer e.g. 252 -> "04:12"
  isLate?: boolean; // For overdue timer badge e.g. "14:26 LATE"
  createdAt: number; // Timestamp for strict FIFO sorting
}
