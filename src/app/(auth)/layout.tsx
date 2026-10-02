import type { ReactNode } from "react";

/**
 * (auth) — Staff authentication screens.
 *
 * Routes: /auth/login · /auth/pin · /auth/outlet · /auth/lupa-password ·
 *         /auth/ganti-password · /auth/kunci-sesi
 *
 * Centred, single-column, no app shell — these screens must work before any
 * session exists.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-sm">{children}</div>
    </div>
  );
}
