import type { ReactNode } from "react";

/**
 * (admin) — Management panel (desktop, data-dense).
 *
 * Routes: /admin · /admin/menu · /admin/meja · /admin/user ·
 *         /admin/pembayaran · /admin/laporan · /admin/settings/*
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <div className="flex min-h-dvh flex-col bg-background">{children}</div>;
}
