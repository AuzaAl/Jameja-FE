import type { ReactNode } from "react";
import { AdminSidebar } from "@/features/admin/components/admin-sidebar";

/**
 * (admin) — Management panel (desktop, data-dense).
 *
 * Routes: /admin · /admin/menu · /admin/meja · /admin/user ·
 *         /admin/pembayaran · /admin/laporan · /admin/settings/*
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      <AdminSidebar />
      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">{children}</div>
    </div>
  );
}
