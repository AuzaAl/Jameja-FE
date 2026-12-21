export type TableStatus =
  "AVAILABLE" | "OCCUPIED" | "BILLED" | "CALLING" | "RESERVED" | "DIRTY" | "BLOCKED" | "SELECTED";

export type OrderItemStatus =
  "PENDING" | "PREPARING" | "COOKING" | "READY" | "SERVED" | "CANCELLED";

export type OrderStatus = OrderItemStatus;

export type FloorZone = "1st Floor" | "2nd Floor" | "Rooftop";

export type FulfilmentMode = "Dine In" | "Pickup" | "Delivery";

export interface CatalogDish {
  id: string;
  name: string;
  category: "Mains" | "Breads" | "Rice" | "Salad" | "Desserts" | "Beverages" | "Starters";
  displayCategory?: string; // e.g. "Starters" if custom
  price: number;
  prepTime: string;
  imageUrl: string;
  isPopular?: boolean;
  defaultModifiers?: string[];
}

export interface OrderItemModifier {
  name: string;
  price?: number;
}

export interface OrderItem {
  id: string;
  menuId?: number;
  name: string;
  category: "food" | "drink" | "dessert";
  price: number;
  qty: number;
  thumbnail: string;
  status: OrderStatus;
  notes?: string;
  modifiers?: OrderItemModifier[];
}

export interface TableActivityLog {
  id: string;
  timestamp: string;
  type: "OPEN" | "ORDER" | "STATUS" | "CALL" | "BILL" | "PAYMENT";
  title: string;
  description: string;
  actor: string;
}

export interface FloorTable {
  id: string;
  beTableId?: number;
  activeOrderId?: number;
  tableGroupId?: number | null;
  number: string; // e.g. "T-1", "T-4"
  zone: FloorZone;
  section: string; // e.g. "Main dining", "Outdoor garden", "VIP lounge"
  capacity: number; // e.g. 2, 4, 6
  status: TableStatus;
  statusTag?: string; // e.g. "In use", "Dirty", "Hold", "Billed", "Calling", "19:30", "Blocked"
  x: number; // pixel coordinate x inside 1120x600 floor canvas
  y: number; // pixel coordinate y inside 1120x600 floor canvas
  shape?: "square" | "rectangle" | "round";
  orderCode?: string;
  guestName?: string;
  isMember?: boolean;
  discountPercent?: number;
  guestCount?: number;
  openedAt?: string;
  durationMinutes?: number;
  serverName?: string;
  subtotal: number;
  discountAmount?: number;
  taxPercent?: number;
  taxAmount?: number;
  serviceChargePercent?: number;
  serviceChargeAmount?: number;
  roundingIncrement?: number;
  roundingAmount?: number;
  totalAmount?: number;
  paidAmount?: number;
  remainingAmount?: number;
  orders: OrderItem[];
  activities?: TableActivityLog[];
  hasCall?: boolean;
  hasBillRequest?: boolean;
}

export interface InboxNotification {
  id: string;
  serviceRequestId?: number;
  alertRule?: string;
  alertSeverity?: "critical" | "warning" | "info" | string;
  tableId?: number | null;
  tableNumber: string;
  zone: FloorZone;
  type: "panggilan" | "pesanan" | "billing" | "buka" | "call" | "bill" | "ready" | "alert";
  title: string;
  description: string;
  timeAgo: string;
  occurredAt?: string | null;
  primaryActionLabel?: string;
  secondaryActionLabel?: string;
  total?: number;
}
