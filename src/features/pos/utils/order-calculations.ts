import type { FulfilmentType } from "../components/pos-ui-kit";
import type { OrderItem } from "../types";

export type PosActiveModal = "hold" | "split" | "discount" | "bayar" | "quick-view" | null;

export const ORDER_CATEGORIES = [
  "All",
  "Mains",
  "Breads",
  "Rice",
  "Salad",
  "Desserts",
  "Beverages",
];

export const DEMO_ORDER_ITEMS: OrderItem[] = [
  {
    id: "ord-item-1",
    name: "Gulab Jamun",
    category: "dessert",
    price: 6.9,
    qty: 1,
    thumbnail:
      "https://images.unsplash.com/photo-1605197148560-6bdfd807656d?w=600&auto=format&fit=crop&q=80",
    status: "PENDING",
    modifiers: [{ name: "Warm · 2 pieces" }],
  },
  {
    id: "ord-item-2",
    name: "Garlic Naan",
    category: "food",
    price: 5.5,
    qty: 1,
    thumbnail:
      "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&auto=format&fit=crop&q=80",
    status: "PENDING",
    modifiers: [{ name: "Butter brushed" }],
  },
  {
    id: "ord-item-3",
    name: "Vegetable Pakoras",
    category: "food",
    price: 10.9,
    qty: 1,
    thumbnail:
      "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=600&auto=format&fit=crop&q=80",
    status: "PENDING",
    modifiers: [{ name: "6 pieces · Mint chutney" }],
  },
  {
    id: "ord-item-4",
    name: "Chicken Kadai",
    category: "food",
    price: 20.9,
    qty: 1,
    thumbnail:
      "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=600&auto=format&fit=crop&q=80",
    status: "PENDING",
    modifiers: [{ name: "Spicy wok curry" }],
  },
];

export interface OrderTotals {
  subtotal: number;
  discountAmount: number;
  packagingFee: number;
  deliveryFee: number;
  serviceCharge: number;
  tax: number;
  totalDue: number;
}

/** Computes POS order financial totals for Dine In, Pickup, and Delivery modes. */
export function computeOrderTotals({
  items,
  discountPercent,
  fulfilment,
}: {
  items: OrderItem[];
  discountPercent: number;
  fulfilment: FulfilmentType;
}): OrderTotals {
  const subtotal = items.reduce((acc, item) => acc + item.price * item.qty, 0);
  if (subtotal === 0) {
    return {
      subtotal: 0,
      discountAmount: 0,
      packagingFee: 0,
      deliveryFee: 0,
      serviceCharge: 0,
      tax: 0,
      totalDue: 0,
    };
  }

  const discountAmount = (subtotal * discountPercent) / 100;
  const packagingFee = fulfilment === "Pickup" ? 0.8 : 0;
  const deliveryFee = fulfilment === "Delivery" ? 3.5 : 0;
  const serviceCharge = fulfilment === "Dine In" ? (subtotal - discountAmount) * 0.03 : 0;
  const taxableBase = subtotal - discountAmount + packagingFee + deliveryFee;
  const tax = Math.round((taxableBase * 0.05 + Number.EPSILON) * 100) / 100;
  const totalDue =
    Math.round(
      (subtotal -
        discountAmount +
        serviceCharge +
        packagingFee +
        deliveryFee +
        tax +
        Number.EPSILON) *
        100,
    ) / 100;

  return {
    subtotal,
    discountAmount,
    packagingFee,
    deliveryFee,
    serviceCharge,
    tax,
    totalDue,
  };
}
