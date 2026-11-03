import type { ReactNode } from "react";

/**
 * (auth) — Staff authentication screens.
 *
 * Routes: /auth/login · /auth/pin · /auth/outlet · /auth/lupa-password ·
 *         /auth/ganti-password · /auth/kunci-sesi
 *
 * Layout ini sengaja dibuat transparent / pass-through agar setiap page
 * bebas mengatur full-screen layout sendiri (grid 2-kolom).
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
