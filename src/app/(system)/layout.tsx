import type { ReactNode } from "react";

/**
 * (system) — System / status screens shown to every role.
 *
 * Routes: /error/403 · /error/404 · /error/offline · /error/qr-expired ·
 *         /error/loading
 */
export default function SystemLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background p-6">
      <div className="w-full max-w-lg">{children}</div>
    </div>
  );
}
