"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import type { Route } from "next";
import { ShieldAlert } from "lucide-react";
import { AdminTopbar } from "@/features/admin/components/admin-topbar";
import { useSession } from "@/features/auth/hooks";
import { cn } from "@/lib/utils";

export type SettingsTabKey = "system" | "outlet" | "shift" | "notifications" | "roles";

const SETTINGS_NAV_ITEMS: Array<{ key: SettingsTabKey; label: string; href: Route }> = [
  { key: "system", label: "Sistem & Hardware", href: "/admin/settings" as Route },
  { key: "outlet", label: "Outlet", href: "/admin/settings/outlet" as Route },
  { key: "shift", label: "Shift & Kasir", href: "/admin/settings/shift-kasir" as Route },
  { key: "notifications", label: "Notifikasi", href: "/admin/settings/notifikasi" as Route },
  { key: "roles", label: "Hak Akses", href: "/admin/settings/roles" as Route },
];

interface SettingsPageShellProps {
  activeKey: SettingsTabKey;
  greeting: string;
  contextNote?: ReactNode;
  statusBadge?: ReactNode;
  actions?: ReactNode;
  allowSupervisor?: boolean;
  restrictedDescription?: string;
  children: ReactNode;
}

export function SettingsPageShell({
  activeKey,
  greeting,
  contextNote,
  statusBadge,
  actions,
  allowSupervisor = false,
  restrictedDescription = "Pengaturan sistem, tarif pajak, dan hardware outlet hanya dapat dikelola oleh Admin Outlet.",
  children,
}: SettingsPageShellProps) {
  const { user } = useSession();
  const isRestricted = Boolean(user && !allowSupervisor && user.role !== "admin");

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      <AdminTopbar greeting={greeting} />

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-3.5 pb-3.5">
        <main className="border-specular-neutral relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto rounded-[16px] bg-[#F5F6F8] p-4 lg:p-5">
          <nav
            aria-label="Sub-halaman Pengaturan Sistem"
            className="flex max-w-full shrink-0 [scrollbar-width:none] items-center gap-1 self-start overflow-x-auto rounded-[10px] bg-[#F4F4F5] p-[3px] select-none [&::-webkit-scrollbar]:hidden"
          >
            {SETTINGS_NAV_ITEMS.map((item) => {
              const isActive = item.key === activeKey;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "inline-flex h-[30px] shrink-0 items-center rounded-[8px] px-3 text-[12px] whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none",
                    isActive
                      ? "border-specular-neutral bg-white font-semibold text-[#09090B] shadow-2xs"
                      : "font-medium text-[#52525B] hover:text-[#09090B]",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {isRestricted ? (
            <div className="border-specular-neutral flex flex-1 flex-col items-center justify-center rounded-[16px] bg-white p-8 text-center shadow-2xs">
              <div className="mb-3 flex size-12 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <ShieldAlert className="size-6" />
              </div>
              <h2 className="text-[15px] font-semibold text-[#09090B]">
                Akses Terbatas untuk Peran Supervisor
              </h2>
              <p className="mt-1 max-w-md text-[13px] text-[#52525B] select-text">
                {restrictedDescription}
              </p>
              <Link
                href="/admin"
                className="border-specular-primary mt-4 inline-flex h-9 items-center rounded-[8px] bg-[#09090B] px-4 text-[12.5px] font-semibold text-white focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none"
              >
                Kembali ke Dashboard
              </Link>
            </div>
          ) : (
            <>
              {(contextNote || statusBadge || actions) && (
                <div className="flex min-h-[38px] shrink-0 flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
                  <div className="min-w-0 text-[13px] text-[#52525B] select-text">
                    {contextNote}
                  </div>

                  {(statusBadge || actions) && (
                    <div className="flex shrink-0 flex-wrap items-center gap-2 self-end sm:self-auto">
                      {statusBadge}
                      {actions}
                    </div>
                  )}
                </div>
              )}

              {children}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
