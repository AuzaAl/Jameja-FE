import Echo from "laravel-echo";
import Pusher from "pusher-js";

import { broadcastAuthUrl, env } from "@/config/env";

/**
 * Laravel Echo client (task [02.12]).
 *
 * Reverb speaks the Pusher protocol, so we use the pusher-js connector with
 * the Reverb host/port from env. `authEndpoint` points at Laravel's
 * `/broadcasting/auth`, which Sanctum guards — only an authenticated staff
 * session can subscribe to a private channel.
 *
 * This module is browser-only; it is imported lazily from client components.
 */

declare global {
  interface Window {
    Pusher: typeof Pusher;
  }
}

let echoInstance: Echo<"reverb"> | null = null;

/** Channels the app knows about. Keep in sync with the backend broadcaster. */
export const channels = {
  /** Table session updates (orders, cart, bill) — customer + staff. */
  tableSession: (sessionId: string | number) => `table-session.${sessionId}`,
  /** Kitchen/Bar board: order lifecycle events per station. */
  station: (station: string) => `station.${station}`,
  /** Cashier inbox: "minta bill", self-QRIS PAID, customer requests. */
  outlet: (outletId: string | number) => `outlet.${outletId}`,
  /** Per-user notifications (bell / toast). */
  user: (userId: string | number) => `user.${userId}`,
} as const;

/** Broadcast event names emitted by the backend. */
export const events = {
  orderCreated: "OrderCreated",
  orderUpdated: "OrderUpdated",
  orderStatusChanged: "OrderStatusChanged",
  sessionUpdated: "SessionUpdated",
  billRequested: "BillRequested",
  paymentPaid: "PaymentPaid",
  customerRequested: "CustomerRequested",
  notificationCreated: "NotificationCreated",
} as const;

function createEcho(): Echo<"reverb"> {
  // Echo expects Pusher on the global scope when using the "pusher" connector.
  if (typeof window !== "undefined" && !window.Pusher) {
    window.Pusher = Pusher;
  }

  return new Echo({
    broadcaster: "reverb",
    key: env.NEXT_PUBLIC_REVERB_APP_KEY,
    wsHost: env.NEXT_PUBLIC_REVERB_HOST,
    wsPort: env.NEXT_PUBLIC_REVERB_PORT,
    wssPort: env.NEXT_PUBLIC_REVERB_PORT,
    forceTLS: env.NEXT_PUBLIC_REVERB_SCHEME === "https",
    enabledTransports: ["ws", "wss"],
    authEndpoint: broadcastAuthUrl,
    auth: {
      headers: {
        Accept: "application/json",
        "X-Requested-With": "XMLHttpRequest",
      },
    },
  });
}

/**
 * Get the singleton Echo instance (browser only).
 * Returns null during SSR.
 */
export function getEcho(): Echo<"reverb"> | null {
  if (typeof window === "undefined") return null;
  if (!echoInstance) echoInstance = createEcho();
  return echoInstance;
}

/** Tear down the connection (e.g. on logout). */
export function disconnectEcho(): void {
  echoInstance?.disconnect();
  echoInstance = null;
}
