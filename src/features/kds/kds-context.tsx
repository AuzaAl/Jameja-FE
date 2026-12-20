"use client";

import React, { createContext, useContext } from "react";
import { useStationBoard } from "@/features/display/use-station-board";
import type { KdsOrder, KdsStation, KdsStatus } from "./types";

interface KdsContextType {
  orders: KdsOrder[];
  isSidebarOpen: boolean;
  setIsSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  toggleSidebar: () => void;
  startPreparing: (orderId: string) => void;
  markReady: (orderId: string) => void;
  markServed: (orderId: string) => void;
  reopenReady: (orderId: string) => void;
  addNewOrder: () => void;
  resetDemoOrders: () => void;
  activeCount: (status: KdsStatus) => number;
  overdueCount: () => number;
  canMarkServed: boolean;
}

const KdsContext = createContext<KdsContextType | undefined>(undefined);

export function KdsProvider({ children }: { children: React.ReactNode }) {
  const board = useStationBoard<KdsStation>({
    station: "kitchen",
    defaultStationLabel: "Hot Line",
    lateThresholdSeconds: 600,
    preparingMessage: "Pesanan mulai disiapkan di dapur",
    readyMessage: "Pesanan siap diantar waiter",
    servedMessage: "Pesanan diserahkan ke pelanggan",
  });

  return <KdsContext.Provider value={board}>{children}</KdsContext.Provider>;
}

export function useKds() {
  const context = useContext(KdsContext);
  if (!context) {
    throw new Error("useKds must be used within a KdsProvider");
  }
  return context;
}
