"use client";

import React, { createContext, useContext } from "react";
import { useStationBoard } from "@/features/display/use-station-board";
import type { BdsOrder, BdsStation, BdsStatus } from "./types";

interface BdsContextType {
  orders: BdsOrder[];
  isSidebarOpen: boolean;
  setIsSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  toggleSidebar: () => void;
  startPreparing: (orderId: string) => void;
  markReady: (orderId: string) => void;
  markServed: (orderId: string) => void;
  reopenReady: (orderId: string) => void;
  addNewOrder: () => void;
  resetDemoOrders: () => void;
  activeCount: (status: BdsStatus) => number;
  overdueCount: () => number;
  canMarkServed: boolean;
}

const BdsContext = createContext<BdsContextType | undefined>(undefined);

export function BdsProvider({ children }: { children: React.ReactNode }) {
  const board = useStationBoard<BdsStation>({
    station: "bar",
    defaultStationLabel: "Bar",
    lateThresholdSeconds: 300,
    preparingMessage: "Pesanan minuman mulai diracik",
    readyMessage: "Minuman selesai diracik",
    servedMessage: "Minuman diserahkan ke runner / tamu",
  });

  return <BdsContext.Provider value={board}>{children}</BdsContext.Provider>;
}

export function useBds() {
  const context = useContext(BdsContext);
  if (!context) {
    throw new Error("useBds must be used within a BdsProvider");
  }
  return context;
}
