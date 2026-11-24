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
import { INITIAL_KDS_ORDERS } from "./mock-data";
import type { KdsOrder, KdsStatus } from "./types";

interface KdsContextType {
  orders: KdsOrder[];
  isSidebarOpen: boolean;
  setIsSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  toggleSidebar: () => void;
  startPreparing: (orderId: string) => void;
  markReady: (orderId: string) => void;
  markServed: (orderId: string) => void;
  addNewOrder: () => void;
  resetDemoOrders: () => void;
  activeCount: (status: KdsStatus) => number;
  overdueCount: () => number;
}

const KdsContext = createContext<KdsContextType | undefined>(undefined);

export function KdsProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = useState<KdsOrder[]>(INITIAL_KDS_ORDERS);
  // Sidebar open by default or toggleable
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
          const isLate = order.status === "preparing" && nextSeconds >= 600;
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
    toast.success("Pesanan mulai disiapkan di dapur!", {
      description: `Order #${orderId} dipindahkan ke antrian Preparing.`,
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
    toast.success("Pesanan siap diantar!", {
      description: `Order #${orderId} dipindahkan ke antrian Siap Diantar (Runner).`,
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
    toast.success("Pesanan telah diserahkan ke pelanggan!", {
      description: `Order #${orderId} selesai dan diarsipkan.`,
    });
  }, []);

  const addNewOrder = useCallback(() => {
    const nextNum = nextOrderNumRef.current++;
    const newOrd: KdsOrder = {
      id: String(nextNum),
      orderNumber: `Order #${nextNum}`,
      type: "Dine-in",
      source: `Meja T-${Math.floor(Math.random() * 12 + 1)} · Dine-in`,
      station: "Hot Line",
      status: "new",
      elapsedSeconds: 0,
      createdAt: Date.now(),
      items: [
        { name: "Nasi Goreng Spesial", qty: 2, modifier: "Pedas sedang" },
        { name: "Es Teh Manis", qty: 2 },
      ],
    };

    setOrders((prev) => [...prev, newOrd]);
    toast.info("Pesanan baru masuk ke dapur!", {
      description: `Order #${nextNum} ditambahkan ke antrian Order Baru.`,
    });
  }, []);

  const resetDemoOrders = useCallback(() => {
    setOrders(INITIAL_KDS_ORDERS);
    toast.info("Antrian KDS di-reset ke data awal.");
  }, []);

  const activeCount = useCallback(
    (status: KdsStatus) => {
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
      setIsSidebarOpen,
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

  return <KdsContext.Provider value={value}>{children}</KdsContext.Provider>;
}

export function useKds() {
  const context = useContext(KdsContext);
  if (!context) {
    throw new Error("useKds must be used within a KdsProvider");
  }
  return context;
}
