import type { ReactNode } from "react";

/**
 * (system) — System / status screens shown to every role.
 *
 * Routes: /error/403 · /error/404 · /error/410 · /error/offline ·
 *         /error/loading (plus /error/qr-expired redirect → /error/410)
 */
export default function SystemLayout({ children }: { children: ReactNode }) {
  return <div className="flex min-h-dvh w-full flex-col bg-white">{children}</div>;
}
