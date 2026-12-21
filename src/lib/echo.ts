import Echo from "laravel-echo";
import Pusher from "pusher-js";

import { broadcastAuthUrl, env } from "@/config/env";
import { apiClient, getAuthToken } from "@/lib/api-client";

/**
 * Laravel Echo client aligned with Jameja-BE Reverb contract (`RealtimeChannels.php`).
 *
 * Reverb speaks the Pusher protocol, so we use the pusher-js connector with
 * the Reverb host/port from env. Private channel authorization goes through
 * `apiClient` (`POST /api/broadcasting/auth`) so Sanctum cookies + Bearer tokens
 * and `X-XSRF-TOKEN` work seamlessly across origins.
 */

declare global {
  interface Window {
    Pusher: typeof Pusher;
  }
}

let echoInstance: Echo<"reverb"> | null = null;

/** Canonical private channel names matching `App\Support\RealtimeChannels`. */
export const channels = {
  /** All orders in an outlet (`admin`, `kasir`, `waiter`). */
  orders: (outletId: string | number) => `outlet.${outletId}.orders`,
  /** Kitchen KDS board (`admin`, `kitchen`). */
  kdsKitchen: (outletId: string | number) => `outlet.${outletId}.kds.kitchen`,
  /** Bar BDS board (`admin`, `bar`). */
  kdsBar: (outletId: string | number) => `outlet.${outletId}.kds.bar`,
  /** Station KDS/BDS board by station key. */
  kds: (outletId: string | number, station: "kitchen" | "bar") =>
    `outlet.${outletId}.kds.${station}`,
  /** Floor plan table status updates (`admin`, `kasir`, `waiter`). */
  tables: (outletId: string | number) => `outlet.${outletId}.tables`,
  /** Cashier payment & request-bill inbox (`admin`, `kasir`). */
  cashier: (outletId: string | number) => `outlet.${outletId}.cashier`,
  /** Waiter ready-to-serve & call-waiter inbox (`admin`, `waiter`). */
  waiter: (outletId: string | number) => `outlet.${outletId}.waiter`,
  /** Per-user Laravel notification channel. */
  user: (userId: string | number) => `App.Models.User.${userId}`,
  /** Public unguessable QR table session channel for customer self-order updates. */
  qrSession: (qrSessionToken: string) => `qr.session.${qrSessionToken}`,
  /** Public menu availability channel (sold-out / restocked sync). */
  catalogMenu: () => "catalog.menu",
} as const;

/**
 * Broadcast event names emitted by the backend (`broadcastAs()`).
 * Laravel Echo requires a leading dot `.` when listening to custom `broadcastAs` names.
 */
export const events = {
  orderSubmitted: ".order.submitted",
  orderTicketCreated: ".order.ticket.created",
  orderStatusChanged: ".order.status.changed",
  paymentStatusChanged: ".payment.status.changed",
  cashierPaymentReceived: ".cashier.payment.received",
  waiterOrderReady: ".waiter.order.ready",
  serviceRequested: ".service.requested",
  serviceRequestUpdated: ".service.request.updated",
  tableStatusChanged: ".table.status.changed",
  menuAvailabilityChanged: ".menu.availability.changed",
  operationalAlert: ".operational.alert",
} as const;

function createEcho(): Echo<"reverb"> {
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
    authorizer: (channel) => ({
      authorize: (socketId, callback) => {
        const token = getAuthToken();
        apiClient
          .post(
            broadcastAuthUrl,
            {
              socket_id: socketId,
              channel_name: channel.name,
            },
            {
              headers: token ? { Authorization: `Bearer ${token}` } : undefined,
            },
          )
          .then((response) => {
            callback(null, response.data);
          })
          .catch((error: unknown) => {
            callback(error instanceof Error ? error : new Error("Broadcast auth failed"), null);
          });
      },
    }),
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
