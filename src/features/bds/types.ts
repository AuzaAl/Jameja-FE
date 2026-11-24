export type BdsFulfillmentType = "Dine-in" | "Takeaway" | "Online";
export type BdsStation = "Hot Line" | "Cold Station" | "Grill" | "Bar";
export type BdsStatus = "new" | "preparing" | "ready" | "served";

export interface BdsOrderItem {
  name: string;
  qty: number;
  modifier?: string;
}

export interface BdsOrder {
  id: string; // e.g. "8421"
  orderNumber: string; // "Order #8421"
  type: BdsFulfillmentType;
  source: string; // e.g. "Meja T-4 · Dine-in", "GoFood · Online", "Takeaway · Bungkus"
  station: BdsStation;
  status: BdsStatus;
  items: BdsOrderItem[];
  elapsedSeconds: number; // For timer e.g. 252 -> "04:12"
  isLate?: boolean; // For overdue timer badge e.g. "14:26 LATE"
  createdAt: number;
}
