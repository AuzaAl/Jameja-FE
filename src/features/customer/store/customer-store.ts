"use client";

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

export interface ActiveVoucher {
  code: string;
  label: string;
  discountAmount: number;
  type?: "fixed" | "percent";
  value?: number;
}

export interface CustomerState {
  tableId: string;
  customerName: string;
  guestCount: number;
  sessionStatus: "active" | "in_kitchen" | "paid" | "expired";
  cart: CustomerCartItem[];
  batches: CustomerOrderBatch[];
  activeVoucher: ActiveVoucher | null;
  waiterCall: CustomerWaiterCall | null;
  selectedPaymentMethod: CustomerPaymentMethod | null;
  activePaymentId: number | null;
  searchQuery: string;
  selectedCategory: string;

  setTableId: (tableId: string) => void;
  setGuestInfo: (name: string, count: number) => void;
  setActivePaymentId: (paymentId: number | null) => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;

  addToCart: (payload: {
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

  setActiveVoucher: (voucher: ActiveVoucher | null) => void;
  removeVoucher: () => void;

  submitOrderToKitchen: () => void;
  callWaiter: (reason: string, note?: string, requestId?: number) => void;
  cancelWaiterCall: () => void;
  selectPaymentMethod: (method: CustomerPaymentMethod) => void;
  markAsPaid: () => void;
  resetSession: () => void;

  getCartItemCount: () => number;
  getCartSubtotal: () => number;
  getConsolidatedItems: () => CustomerOrderItem[];
  getBillSubtotal: () => number;
}

export const useCustomerStore = create<CustomerState>()(
  persist(
    (set, get) => ({
      tableId: "",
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

      setTableId: (tableId: string) =>
        set((state) => {
          // Scope cart & voucher per table so switching tables never leaks previous table's draft.
          if (state.tableId && state.tableId !== tableId) {
            return {
              tableId,
              cart: [],
              batches: [],
              activeVoucher: null,
              waiterCall: null,
              activePaymentId: null,
              sessionStatus: "active",
              selectedCategory: "Semua",
              searchQuery: "",
            };
          }
          return { tableId };
        }),

      setGuestInfo: (customerName: string, guestCount: number) => set({ customerName, guestCount }),
      setActivePaymentId: (activePaymentId: number | null) => set({ activePaymentId }),
      setSearchQuery: (query: string) => set({ searchQuery: query }),
      setSelectedCategory: (category: string) => set({ selectedCategory: category }),

      addToCart: ({
        menuItem,
        portion,
        spicyLevel = 0,
        selectedModifiers = [],
        specialNotes = "",
        quantity = 1,
      }) => {
        const defaultPortion = portion || {
          id: "p-default",
          name: "Reguler",
          priceDelta: 0,
          isDefault: true,
        };

        const modifierExtra = selectedModifiers.reduce((acc, m) => acc + m.priceDelta, 0);
        const unitPrice = menuItem.price + defaultPortion.priceDelta + modifierExtra;
        const totalItemPrice = unitPrice * quantity;

        const cartItemId = `${menuItem.id}-${defaultPortion.id}-${spicyLevel}-${selectedModifiers
          .map((m) => m.id)
          .sort()
          .join("-")}-${specialNotes.trim()}`;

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
            specialNotes: specialNotes.trim(),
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

      clearCart: () => set({ cart: [], activeVoucher: null }),

      setActiveVoucher: (voucher: ActiveVoucher | null) => set({ activeVoucher: voucher }),
      removeVoucher: () => set({ activeVoucher: null }),

      submitOrderToKitchen: () => {
        const state = get();
        if (state.cart.length === 0) return;

        const batchNumber = state.batches.length + 1;
        const batchItems: CustomerOrderItem[] = state.cart.map((cartItem) => {
          const unitPrice = cartItem.totalItemPrice / cartItem.quantity;
          return {
            id: `${cartItem.menuItem.id}-${Date.now()}`,
            name: cartItem.menuItem.name,
            quantity: cartItem.quantity,
            portion: cartItem.portion.name,
            spicyLevel: cartItem.spicyLevel,
            selectedModifiers: cartItem.selectedModifiers.map((m) => m.name),
            unitPrice,
            totalPrice: cartItem.totalItemPrice,
            status: "received",
          };
        });

        const subtotal = batchItems.reduce((acc, item) => acc + item.totalPrice, 0);
        const newBatch: CustomerOrderBatch = {
          batchId: `BATCH-${batchNumber}`,
          batchNumber,
          submittedAt: new Date().toISOString(),
          estimatedMinutes: 0,
          status: "received",
          items: batchItems,
          subtotal,
        };

        set({
          batches: [...state.batches, newBatch],
          cart: [],
          sessionStatus: "in_kitchen",
        });
      },

      callWaiter: (reason: string, note?: string, requestId?: number) => {
        set({
          waiterCall: {
            id: requestId,
            reason,
            note,
            requestedAt: Date.now(),
            status: "calling",
          },
        });
      },

      cancelWaiterCall: () => set({ waiterCall: null }),
      selectPaymentMethod: (method: CustomerPaymentMethod) =>
        set({ selectedPaymentMethod: method }),
      markAsPaid: () => set({ sessionStatus: "paid" }),

      resetSession: () => {
        set({
          sessionStatus: "active",
          cart: [],
          batches: [],
          activeVoucher: null,
          waiterCall: null,
          selectedPaymentMethod: null,
          activePaymentId: null,
          searchQuery: "",
          selectedCategory: "Semua",
        });
      },

      getCartItemCount: () => get().cart.reduce((acc, item) => acc + item.quantity, 0),
      getCartSubtotal: () => get().cart.reduce((acc, item) => acc + item.totalItemPrice, 0),

      getConsolidatedItems: () => {
        const itemsMap = new Map<string, CustomerOrderItem>();
        get().batches.forEach((batch) => {
          batch.items.forEach((item) => {
            const key = `${item.name}-${item.portion}-${item.selectedModifiers?.join(",")}`;
            const existing = itemsMap.get(key);
            if (existing) {
              existing.quantity += item.quantity;
              existing.totalPrice += item.totalPrice;
            } else {
              itemsMap.set(key, { ...item });
            }
          });
        });
        return Array.from(itemsMap.values());
      },

      getBillSubtotal: () => {
        return get().batches.reduce((acc, b) => acc + b.subtotal, 0);
      },
    }),
    {
      name: "jameja_customer_table_session_v4",
      partialize: (state) => ({
        tableId: state.tableId,
        customerName: state.customerName,
        guestCount: state.guestCount,
        cart: state.cart,
        activeVoucher: state.activeVoucher,
        waiterCall: state.waiterCall,
        selectedPaymentMethod: state.selectedPaymentMethod,
        activePaymentId: state.activePaymentId,
      }),
    },
  ),
);
