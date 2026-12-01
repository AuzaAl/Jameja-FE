import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  CustomerCartItem,
  CustomerMenuItem,
  CustomerModifierOption,
  CustomerOrderBatch,
  CustomerOrderItem,
  CustomerPaymentMethod,
  CustomerWaiterCall,
} from "../types";

export interface VoucherState {
  code: string;
  label: string;
  discountAmount: number;
}

interface CustomerState {
  tableId: string;
  customerName: string;
  guestCount: number;
  sessionStatus: "active" | "in_kitchen" | "billed" | "paid" | "expired";
  cart: CustomerCartItem[];
  batches: CustomerOrderBatch[];
  activeVoucher: VoucherState | null;
  waiterCall: CustomerWaiterCall | null;
  selectedPaymentMethod: CustomerPaymentMethod | null;
  activePaymentId: number | null;
  searchQuery: string;
  selectedCategory: string;

  // Actions
  setTableId: (tableId: string) => void;
  setGuestInfo: (customerName: string, guestCount: number) => void;
  setActivePaymentId: (paymentId: number | null) => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  addToCart: (params: {
    menuItem: CustomerMenuItem;
    portion?: CustomerModifierOption;
    spicyLevel?: number;
    selectedModifiers?: CustomerModifierOption[];
    specialNotes?: string;
    quantity?: number;
  }) => void;
  updateCartQty: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  applyVoucher: (code: string) => boolean;
  removeVoucher: () => void;
  submitOrderToKitchen: () => void;
  callWaiter: (reason: string, note?: string) => void;
  cancelWaiterCall: () => void;
  selectPaymentMethod: (method: CustomerPaymentMethod) => void;
  markAsPaid: () => void;
  resetSession: () => void;
  demoPopulateSession: () => void;

  // Selectors / Helpers
  getCartItemCount: () => number;
  getCartSubtotal: () => number;
  getCartPb1Tax: () => number;
  getCartServiceCharge: () => number;
  getCartGrandTotal: () => number;
  getConsolidatedItems: () => CustomerOrderItem[];
  getConsolidatedSubtotal: () => number;
  getConsolidatedPb1Tax: () => number;
  getConsolidatedServiceCharge: () => number;
  getConsolidatedGrandTotal: () => number;
}

const DEFAULT_INITIAL_CART: CustomerCartItem[] = [
  {
    cartItemId: "cart-butter-chicken-keju-2",
    menuItem: {
      id: "item-butter-chicken",
      slug: "butter-chicken",
      name: "Butter Chicken Masala",
      category: "Makanan",
      price: 48000,
      description:
        "Ayam tandoori panggang dalam kuah kari mentega gurih manis legit berempah khas JaMeja.",
      image:
        "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=600&auto=format&fit=crop&q=80",
      ratingText: "★ 4.8 · Rekomendasi",
    },
    quantity: 2,
    portion: { id: "p-med", name: "Medium", priceDelta: 0, isDefault: true },
    spicyLevel: 1,
    selectedModifiers: [{ id: "top-keju", name: "Keju Melt Panas (+10k)", priceDelta: 10000 }],
    totalItemPrice: 116000,
  },
  {
    cartItemId: "cart-garlic-naan-1",
    menuItem: {
      id: "item-garlic-naan",
      slug: "garlic-naan",
      name: "Garlic Butter Naan",
      category: "Roti",
      price: 18000,
      description: "Roti pipih berongga renyah oles mentega bawang putih bakar tandoor hangat.",
      image:
        "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&auto=format&fit=crop&q=80",
      ratingText: "★ 4.8 · Rekomendasi",
    },
    quantity: 1,
    portion: { id: "p-reg-naan", name: "1 Porsi (2 Potong)", priceDelta: 0, isDefault: true },
    spicyLevel: 0,
    selectedModifiers: [{ id: "mod-naan", name: "Roti Tandoor Hangat", priceDelta: 0 }],
    totalItemPrice: 18000,
  },
  {
    cartItemId: "cart-mango-lassi-1",
    menuItem: {
      id: "item-mango-lassi",
      slug: "mango-lassi",
      name: "Mango Lassi Dingin",
      category: "Minuman",
      price: 22000,
      description: "Minuman yoghurt mangga kental manis segar dengan taburan kapulaga halus.",
      image:
        "https://images.unsplash.com/photo-1546173159-315724a31696?w=600&auto=format&fit=crop&q=80",
      ratingText: "★ 4.9 · Populer",
    },
    quantity: 1,
    portion: { id: "p-drink-reg", name: "Regular Glass", priceDelta: 0, isDefault: true },
    spicyLevel: 0,
    selectedModifiers: [{ id: "mod-lassi", name: "Less Sugar, Extra Ice", priceDelta: 0 }],
    totalItemPrice: 22000,
  },
];

const DEFAULT_INITIAL_BATCHES: CustomerOrderBatch[] = [
  {
    batchId: "042",
    batchNumber: 1,
    submittedAt: "2026-04-28T13:42:00.000Z",
    estimatedMinutes: 12,
    status: "cooking",
    items: [
      {
        id: "batch-item-1",
        name: "Butter Chicken Masala",
        quantity: 2,
        portion: "Medium",
        spicyLevel: 1,
        selectedModifiers: ["Keju Melt Panas"],
        unitPrice: 58000,
        totalPrice: 116000,
        status: "cooking",
      },
      {
        id: "batch-item-2",
        name: "Garlic Butter Naan",
        quantity: 1,
        portion: "1 Porsi (2 Potong)",
        spicyLevel: 0,
        selectedModifiers: ["Roti Tandoor Hangat"],
        unitPrice: 18000,
        totalPrice: 18000,
        status: "cooking",
      },
      {
        id: "batch-item-3",
        name: "Mango Lassi Dingin",
        quantity: 1,
        portion: "Regular Glass",
        spicyLevel: 0,
        selectedModifiers: ["Less Sugar, Extra Ice"],
        unitPrice: 22000,
        totalPrice: 22000,
        status: "served",
      },
    ],
    subtotal: 174000,
  },
];

export const useCustomerStore = create<CustomerState>()(
  persist(
    (set, get) => ({
      tableId: "T-04",
      customerName: "",
      guestCount: 2,
      sessionStatus: "active",
      cart: [],
      batches: [],
      activeVoucher: null,
      waiterCall: null,
      selectedPaymentMethod: null,
      activePaymentId: null,
      searchQuery: "",
      selectedCategory: "Semua",

      demoPopulateSession: () => {
        set({
          sessionStatus: "in_kitchen",
          cart: DEFAULT_INITIAL_CART,
          batches: DEFAULT_INITIAL_BATCHES,
          activeVoucher: {
            code: "JAMEJA15",
            label: "Diskon Promo JaMeja",
            discountAmount: 15000,
          },
          selectedPaymentMethod: "qris",
        });
      },

      setTableId: (tableId: string) => set({ tableId }),
      setGuestInfo: (customerName: string, guestCount: number) => set({ customerName, guestCount }),
      setActivePaymentId: (activePaymentId: number | null) => set({ activePaymentId }),

      setSearchQuery: (query: string) => set({ searchQuery: query }),

      setSelectedCategory: (category: string) => set({ selectedCategory: category }),

      addToCart: ({
        menuItem,
        portion,
        spicyLevel = 1,
        selectedModifiers = [],
        specialNotes = "",
        quantity = 1,
      }) => {
        const defaultPortion = portion ||
          menuItem.portionOptions?.[0] || { id: "p-default", name: "Reguler", priceDelta: 0 };

        // calculate unit price
        const modifierExtra = selectedModifiers.reduce((acc, m) => acc + m.priceDelta, 0);
        const unitPrice = menuItem.price + defaultPortion.priceDelta + modifierExtra;
        const totalItemPrice = unitPrice * quantity;

        const cartItemId = `${menuItem.id}-${defaultPortion.id}-${spicyLevel}-${selectedModifiers
          .map((m) => m.id)
          .sort()
          .join("-")}-${specialNotes}`;

        set((state) => {
          const existingIndex = state.cart.findIndex((item) => item.cartItemId === cartItemId);
          if (existingIndex > -1) {
            const nextCart = [...state.cart];
            const existing = nextCart[existingIndex];
            const nextQty = existing.quantity + quantity;
            nextCart[existingIndex] = {
              ...existing,
              quantity: nextQty,
              totalItemPrice: unitPrice * nextQty,
            };
            return { cart: nextCart };
          }

          const newItem: CustomerCartItem = {
            cartItemId,
            menuItem,
            quantity,
            portion: defaultPortion,
            spicyLevel,
            selectedModifiers,
            specialNotes,
            totalItemPrice,
          };
          return { cart: [...state.cart, newItem] };
        });
      },

      updateCartQty: (cartItemId: string, delta: number) => {
        set((state) => {
          const item = state.cart.find((c) => c.cartItemId === cartItemId);
          if (!item) return state;

          const newQty = item.quantity + delta;
          if (newQty <= 0) {
            return { cart: state.cart.filter((c) => c.cartItemId !== cartItemId) };
          }

          const unitPrice = item.totalItemPrice / item.quantity;
          return {
            cart: state.cart.map((c) =>
              c.cartItemId === cartItemId
                ? { ...c, quantity: newQty, totalItemPrice: unitPrice * newQty }
                : c,
            ),
          };
        });
      },

      removeFromCart: (cartItemId: string) => {
        set((state) => ({
          cart: state.cart.filter((c) => c.cartItemId !== cartItemId),
        }));
      },

      clearCart: () => set({ cart: [] }),

      applyVoucher: (code: string) => {
        const upper = code.trim().toUpperCase();
        if (upper === "JAMEJA15" || upper === "HAPPYHOUR" || upper === "JAMEJA") {
          set({
            activeVoucher: {
              code: upper,
              label: "Diskon Promo JaMeja",
              discountAmount: 15000,
            },
          });
          return true;
        }
        return false;
      },

      removeVoucher: () => set({ activeVoucher: null }),

      submitOrderToKitchen: () => {
        const state = get();
        if (state.cart.length === 0) return;

        const batchNumber = state.batches.length + 1;
        const batchItems: CustomerOrderItem[] = state.cart.map((cartItem) => {
          const unitPrice = cartItem.totalItemPrice / cartItem.quantity;
          return {
            id: `${cartItem.menuItem.id}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            name: cartItem.menuItem.name,
            quantity: cartItem.quantity,
            portion: cartItem.portion.name,
            spicyLevel: cartItem.spicyLevel,
            selectedModifiers: cartItem.selectedModifiers.map((m) => m.name),
            unitPrice,
            totalPrice: cartItem.totalItemPrice,
            status: "cooking",
          };
        });

        const batchSubtotal = batchItems.reduce((acc, i) => acc + i.totalPrice, 0);

        const newBatch: CustomerOrderBatch = {
          batchId: `BATCH-T4-${String(batchNumber).padStart(2, "0")}`,
          batchNumber,
          submittedAt: new Date().toISOString(),
          estimatedMinutes: 12 + batchNumber * 2,
          status: "cooking",
          items: batchItems,
          subtotal: batchSubtotal,
        };

        set({
          batches: [...state.batches, newBatch],
          cart: [],
          sessionStatus: "in_kitchen",
        });
      },

      callWaiter: (reason: string, note?: string) => {
        set({
          waiterCall: {
            reason,
            note,
            waiterName: "Rian S.",
            eta: "~2 Menit",
            requestedAt: Date.now(),
            status: "calling",
          },
        });
      },

      cancelWaiterCall: () => set({ waiterCall: null }),

      selectPaymentMethod: (method: CustomerPaymentMethod) => {
        set({ selectedPaymentMethod: method });
      },

      markAsPaid: () => {
        set({ sessionStatus: "paid" });
      },

      resetSession: () => {
        set({
          sessionStatus: "active",
          cart: [],
          batches: [],
          activeVoucher: null,
          waiterCall: null,
          selectedPaymentMethod: "qris",
        });
      },

      getCartItemCount: () => {
        return get().cart.reduce((acc, item) => acc + item.quantity, 0);
      },

      getCartSubtotal: () => {
        return get().cart.reduce((acc, item) => acc + item.totalItemPrice, 0);
      },

      getCartPb1Tax: () => {
        const subtotal = get().getCartSubtotal();
        const discount = get().activeVoucher?.discountAmount || 0;
        const taxable = Math.max(0, subtotal - discount);
        return Math.round(taxable * 0.1); // PB1 10%
      },

      getCartServiceCharge: () => {
        const subtotal = get().getCartSubtotal();
        const discount = get().activeVoucher?.discountAmount || 0;
        const taxable = Math.max(0, subtotal - discount);
        return Math.round(taxable * 0.05); // Service 5%
      },

      getCartGrandTotal: () => {
        const subtotal = get().getCartSubtotal();
        const discount = get().activeVoucher?.discountAmount || 0;
        const taxable = Math.max(0, subtotal - discount);
        const pb1 = Math.round(taxable * 0.1);
        const service = Math.round(taxable * 0.05);
        return taxable + pb1 + service;
      },

      getConsolidatedItems: () => {
        const batches = get().batches;
        const consolidated: CustomerOrderItem[] = [];
        batches.forEach((b) => {
          b.items.forEach((item) => {
            consolidated.push(item);
          });
        });
        return consolidated;
      },

      getConsolidatedSubtotal: () => {
        const batches = get().batches;
        return batches.reduce((acc, b) => acc + b.subtotal, 0);
      },

      getConsolidatedPb1Tax: () => {
        const subtotal = get().getConsolidatedSubtotal();
        const discount = get().activeVoucher?.discountAmount || 0;
        const taxable = Math.max(0, subtotal - discount);
        return Math.round(taxable * 0.1);
      },

      getConsolidatedServiceCharge: () => {
        const subtotal = get().getConsolidatedSubtotal();
        const discount = get().activeVoucher?.discountAmount || 0;
        const taxable = Math.max(0, subtotal - discount);
        return Math.round(taxable * 0.05);
      },

      getConsolidatedGrandTotal: () => {
        const subtotal = get().getConsolidatedSubtotal();
        const discount = get().activeVoucher?.discountAmount || 0;
        const taxable = Math.max(0, subtotal - discount);
        const pb1 = Math.round(taxable * 0.1);
        const service = Math.round(taxable * 0.05);
        return taxable + pb1 + service;
      },
    }),
    {
      name: "jameja_customer_table_session_v3",
    },
  ),
);
