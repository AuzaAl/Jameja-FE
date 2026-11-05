import type { ReactNode } from "react";

/**
 * (staff) — Route group for kasir + waiter screens.
 *
 * Devices: kasir desktop (keyboard-first, dense) and waiter tablet (one hand).
 * Routes: /pos/* and /waiter/*
 *
 * Both are SPA-style apps behind Sanctum auth, so this layout only provides the
 * app shell; auth enforcement happens in proxy.ts.
 */
export default function StaffLayout({ children }: { children: ReactNode }) {
  return <div className="h-dvh w-full overflow-hidden bg-white">{children}</div>;
}
