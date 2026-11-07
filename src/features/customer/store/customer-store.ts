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
  sessionStatus: "active" | "in_kitchen" | "billed" | "paid" | "expired";
  cart: CustomerCartItem[];
  batches: CustomerOrderBatch[];
  activeVoucher: VoucherState | null;
  waiterCall: CustomerWaiterCall | null;
  selectedPaymentMethod: CustomerPaymentMethod | null;
  searchQuery: string;
  selectedCategory: string;

  // Actions
  setTableId: (tableId: string) => void;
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

export const useCustomerStore = create<CustomerState>()(
  persist(
    (set, get) => ({
      tableId: "T-4",
      sessionStatus: "active",
      cart: [],
      batches: [],
      activeVoucher: null,
      waiterCall: null,
      selectedPaymentMethod: "qris",
      searchQuery: "",
      selectedCategory: "Semua",

      setTableId: (tableId: string) => set({ tableId }),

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
            waiterName: "Mas Budi",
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
      name: "jameja_customer_table_session",
    },
  ),
);
