/**
 * JaMeja Customer Self-Order & Pay Type Definitions
 * Aligned with jameja-mobile-qr-system.md & FigCraft design tokens.
 */

export interface CustomerModifierOption {
  id: string;
  name: string;
  priceDelta: number; // in IDR
  isDefault?: boolean;
}

export interface CustomerModifierGroup {
  id: string;
  title: string;
  type: "radio" | "checkbox";
  required?: boolean;
  options: CustomerModifierOption[];
}

export interface CustomerMenuItem {
  id: string;
  slug: string;
  name: string;
  category: "Semua" | "Makanan" | "Minuman" | "Roti" | "Camilan" | "Lainnya";
  price: number;
  description: string;
  detailedStory?: string;
  image?: string;
  isPopular?: boolean;
  tag?: string; // e.g. "Favorit", "Pedas", "Best Pairing", "Segar"
  rating?: number;
  ratingText?: string; // e.g. "★ 4.9 · 1.2k+ Terjual" or "★ 4.8 · Rekomendasi"
  isSoldOut?: boolean;
  portionOptions?: CustomerModifierOption[]; // Reguler (0), Jumbo (+15000)
  spicyLevels?: { level: number; label: string }[]; // Level 0 - 3
  modifierGroups?: CustomerModifierGroup[]; // Toppings, add-ons
  recommendedDrinkSlugs?: string[]; // IDs of companion drinks
}

export interface CustomerCartItem {
  cartItemId: string; // unique UUID per cart entry
  menuItem: CustomerMenuItem;
  quantity: number;
  portion: CustomerModifierOption;
  spicyLevel?: number;
  selectedModifiers: CustomerModifierOption[];
  specialNotes?: string;
  totalItemPrice: number; // calculated item unit * qty
}

export interface CustomerOrderItem {
  id: string;
  name: string;
  quantity: number;
  portion: string;
  spicyLevel?: number;
  selectedModifiers?: string[];
  unitPrice: number;
  totalPrice: number;
  status: "received" | "cooking" | "served";
}

export interface CustomerOrderBatch {
  batchId: string;
  batchNumber: number; // Round 1, Round 2
  submittedAt: string; // ISO string
  estimatedMinutes: number;
  status: "received" | "cooking" | "served";
  items: CustomerOrderItem[];
  subtotal: number;
}

export interface CustomerNotification {
  id: string;
  category?: string;
  type: "kitchen" | "service" | "promo" | "bill" | "order";
  title: string;
  message: string;
  timestamp: string;
  isUnread?: boolean;
  actionUrl?: string;
}

export type CustomerPaymentMethod = "qris" | "cash" | "card" | "ewallet";

export interface CustomerWaiterCall {
  reason: string;
  note?: string;
  waiterName: string;
  eta: string;
  requestedAt: number;
  status: "calling" | "acknowledged" | "completed";
}
