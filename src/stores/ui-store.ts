import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

/**
 * UI-only state (task [02.9]).
 *
 * ⚠️ RULE: nothing here may be server data.
 *   - Modal open/closed          → yes
 *   - Active tab / filter / sort → yes
 *   - Selected table (transient) → yes
 *   - The shared cart            → NO. The cart belongs to a Table Session and
 *     lives on the server (TanStack Query). Putting it here breaks realtime
 *     sync between the customer, waiter and cashier (see STACK.md).
 */

export type UiStore = {
  // --- Shell --------------------------------------------------------------
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;

  // --- POS / table view ---------------------------------------------------
  selectedTableId: string | number | null;
  setSelectedTableId: (id: string | number | null) => void;

  // --- Menu browsing ------------------------------------------------------
  menuCategoryId: string | number | null;
  setMenuCategoryId: (id: string | number | null) => void;
  menuSearch: string;
  setMenuSearch: (value: string) => void;

  // --- Preferences (persisted) -------------------------------------------
  /** Kitchen/Bar display: play a sound when a new order arrives. */
  kitchenSoundEnabled: boolean;
  setKitchenSoundEnabled: (enabled: boolean) => void;
  /** Waiter terminal: play a gentle chime for calls, ready orders, and SLA alerts. */
  waiterSoundEnabled: boolean;
  setWaiterSoundEnabled: (enabled: boolean) => void;
  /** Cashier POS: play a gentle chime for bill requests, QRIS paid, and SLA alerts. */
  cashierSoundEnabled: boolean;
  setCashierSoundEnabled: (enabled: boolean) => void;

  /** Density for the desktop POS grid. */
  compactTables: boolean;
  setCompactTables: (compact: boolean) => void;
};

export const useUiStore = create<UiStore>()(
  persist(
    (set) => ({
      sidebarOpen: false,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

      selectedTableId: null,
      setSelectedTableId: (id) => set({ selectedTableId: id }),

      menuCategoryId: null,
      setMenuCategoryId: (id) => set({ menuCategoryId: id }),
      menuSearch: "",
      setMenuSearch: (value) => set({ menuSearch: value }),

      kitchenSoundEnabled: true,
      setKitchenSoundEnabled: (enabled) => set({ kitchenSoundEnabled: enabled }),

      waiterSoundEnabled: true,
      setWaiterSoundEnabled: (enabled) => set({ waiterSoundEnabled: enabled }),

      cashierSoundEnabled: true,
      setCashierSoundEnabled: (enabled) => set({ cashierSoundEnabled: enabled }),

      compactTables: false,
      setCompactTables: (compact) => set({ compactTables: compact }),
    }),
    {
      name: "jameja-ui",
      storage: createJSONStorage(() => localStorage),
      // Only persist genuine preferences — never transient selections.
      partialize: (state) => ({
        sidebarOpen: state.sidebarOpen,
        kitchenSoundEnabled: state.kitchenSoundEnabled,
        waiterSoundEnabled: state.waiterSoundEnabled,
        cashierSoundEnabled: state.cashierSoundEnabled,
        compactTables: state.compactTables,
      }),
    },
  ),
);
