"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { toast } from "sonner";
import { INITIAL_BDS_ORDERS } from "./mock-data";
import type { BdsOrder, BdsStatus } from "./types";

interface BdsContextType {
  orders: BdsOrder[];
  isSidebarOpen: boolean;
  setIsSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  toggleSidebar: () => void;
  startPreparing: (orderId: string) => void;
  markReady: (orderId: string) => void;
  markServed: (orderId: string) => void;
  addNewOrder: () => void;
  resetDemoOrders: () => void;
  activeCount: (status: BdsStatus) => number;
  overdueCount: () => number;
}

const BdsContext = createContext<BdsContextType | undefined>(undefined);

export function BdsProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = useState<BdsOrder[]>(INITIAL_BDS_ORDERS);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const nextOrderNumRef = useRef<number>(8501);

  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen((prev) => !prev);
  }, []);

  // Keyboard shortcut: ⌘B / Ctrl+B to toggle sidebar
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setIsSidebarOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Live timer tick every 1 second
  useEffect(() => {
    const timer = setInterval(() => {
      setOrders((prev) =>
        prev.map((order) => {
          if (order.status === "served") return order;
          const nextSeconds = order.elapsedSeconds + 1;
          const isLate = order.status === "preparing" && nextSeconds >= 300;
          return {
            ...order,
            elapsedSeconds: nextSeconds,
            isLate: isLate || order.isLate,
          };
        }),
      );
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const startPreparing = useCallback((orderId: string) => {
    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id === orderId) {
          return { ...ord, status: "preparing", elapsedSeconds: 0 };
        }
        return ord;
      }),
    );
    toast.success("Pesanan minuman mulai diracik!", {
      description: `Order #${orderId} dipindahkan ke antrian Sedang Diracik.`,
    });
  }, []);

  const markReady = useCallback((orderId: string) => {
    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id === orderId) {
          return { ...ord, status: "ready", isLate: false };
        }
        return ord;
      }),
    );
    toast.success("Minuman selesai diracik!", {
      description: `Order #${orderId} dipindahkan ke antrian Minuman Siap (Runner).`,
    });
  }, []);

  const markServed = useCallback((orderId: string) => {
    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id === orderId) {
          return { ...ord, status: "served" };
        }
        return ord;
      }),
    );
    toast.success("Minuman diserahkan ke runner / tamu!", {
      description: `Order #${orderId} telah selesai diserahkan.`,
    });
  }, []);

  const addNewOrder = useCallback(() => {
    const randomId = String(nextOrderNumRef.current++);
    const newOrd: BdsOrder = {
      id: randomId,
      orderNumber: `Order #${randomId}`,
      type: "Dine-in",
      source: `Meja T-${Math.floor(1 + Math.random() * 12)} · Dine-in`,
      station: "Bar",
      status: "new",
      elapsedSeconds: 0,
      createdAt: Date.now(),
      items: [
        { name: "Iced Sea Salt Latte", qty: 1, modifier: "Oat milk · Less sweet" },
        { name: "Matcha Espresso Fusion", qty: 1 },
      ],
    };
    setOrders((prev) => [newOrd, ...prev]);
    toast("Order minuman baru masuk!", {
      description: `${newOrd.orderNumber} dari ${newOrd.source}`,
    });
  }, []);

  const resetDemoOrders = useCallback(() => {
    setOrders(INITIAL_BDS_ORDERS);
    toast.info("Data antrian BDS direset ke kondisi awal demo.");
  }, []);

  const activeCount = useCallback(
    (status: BdsStatus) => {
      return orders.filter((o) => o.status === status).length;
    },
    [orders],
  );

  const overdueCount = useCallback(() => {
    return orders.filter((o) => o.status === "preparing" && o.isLate).length;
  }, [orders]);

  const value = useMemo(
    () => ({
      orders,
      isSidebarOpen,
      setIsSidebarOpen,
      toggleSidebar,
      startPreparing,
      markReady,
      markServed,
      addNewOrder,
      resetDemoOrders,
      activeCount,
      overdueCount,
    }),
    [
      orders,
      isSidebarOpen,
      toggleSidebar,
      startPreparing,
      markReady,
      markServed,
      addNewOrder,
      resetDemoOrders,
      activeCount,
      overdueCount,
    ],
  );

  return <BdsContext.Provider value={value}>{children}</BdsContext.Provider>;
}

export function useBds() {
  const ctx = useContext(BdsContext);
  if (!ctx) {
    throw new Error("useBds must be used within a BdsProvider");
  }
  return ctx;
}
