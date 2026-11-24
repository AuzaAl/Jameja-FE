"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Store,
  Armchair,
  ReceiptText,
  Receipt,
  ChefHat,
  Package,
  BarChart3,
  Settings,
  Search,
  LogOut,
} from "lucide-react";

interface AdminSidebarProps {
  activePath?: string;
  variant?: "workspace" | "navigasi";
  brandSubtitle?: string;
  searchPlaceholder?: string;
  sectionLabel?: string;
  userRole?: string;
  showLogout?: boolean;
}

export function AdminSidebar({
  activePath,
  variant,
  brandSubtitle,
  searchPlaceholder,
  sectionLabel,
  userRole,
  showLogout,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const currentPath = activePath ?? pathname;

  const isNavigasi =
    variant === "navigasi" ||
    currentPath.startsWith("/admin/laporan") ||
    currentPath.startsWith("/admin/meja");

  const effectiveBrandSubtitle = brandSubtitle ?? (isNavigasi ? "Manajemen Outlet" : "Denah Meja");
  const effectiveSearchPlaceholder = searchPlaceholder ?? (isNavigasi ? "Cari..." : "Search");
  const effectiveSectionLabel = sectionLabel ?? (isNavigasi ? "NAVIGASI" : "WORKSPACE");
  const effectiveUserRole = userRole ?? (isNavigasi ? "Shift · Kasir" : "Shift · Counter");
  const effectiveShowLogout = showLogout ?? true;

  const navItems: Array<{
    name: string;
    href: Route;
    icon: React.ComponentType<{ className?: string }>;
    isActive: boolean;
  }> = isNavigasi
    ? [
        {
          name: "Dasbor",
          href: "/admin",
          icon: LayoutDashboard,
          isActive: currentPath === "/admin" || currentPath === "/admin/dashboard",
        },
        {
          name: "Kasir POS",
          href: "/pos",
          icon: Store,
          isActive: currentPath.startsWith("/pos") && !currentPath.includes("transaksi"),
        },
        {
          name: "Denah Meja",
          href: "/admin/meja",
          icon: Armchair,
          isActive: currentPath.startsWith("/admin/meja"),
        },
        {
          name: "Staff & Akses",
          href: "/admin/user",
          icon: ReceiptText,
          isActive: currentPath.startsWith("/admin/user"),
        },
        {
          name: "Pesanan",
          href: "/pos/transaksi",
          icon: Receipt,
          isActive: currentPath.includes("transaksi"),
        },
        {
          name: "Layar Dapur",
          href: "/kitchen",
          icon: ChefHat,
          isActive: currentPath.startsWith("/kitchen"),
        },
        {
          name: "Menu & Katalog",
          href: "/admin/menu",
          icon: Package,
          isActive: currentPath.startsWith("/admin/menu"),
        },
        {
          name: "Laporan",
          href: "/admin/laporan",
          icon: BarChart3,
          isActive: currentPath.startsWith("/admin/laporan"),
        },
        {
          name: "Pengaturan",
          href: "/admin/settings",
          icon: Settings,
          isActive:
            currentPath.startsWith("/admin/settings") ||
            currentPath.startsWith("/admin/pembayaran"),
        },
      ]
    : [
        {
          name: "Dashboard",
          href: "/admin",
          icon: LayoutDashboard,
          isActive: currentPath === "/admin" || currentPath === "/admin/dashboard",
        },
        {
          name: "POS",
          href: "/pos",
          icon: Store,
          isActive: currentPath.startsWith("/pos") && !currentPath.includes("transaksi"),
        },
        {
          name: "Tables",
          href: "/admin/meja",
          icon: Armchair,
          isActive: currentPath.startsWith("/admin/meja"),
        },
        {
          name: "Staff & Akses",
          href: "/admin/user",
          icon: ReceiptText,
          isActive: currentPath.startsWith("/admin/user"),
        },
        {
          name: "Orders",
          href: "/pos/transaksi",
          icon: Receipt,
          isActive: currentPath.includes("transaksi"),
        },
        {
          name: "Kitchen Display",
          href: "/kitchen",
          icon: ChefHat,
          isActive: currentPath.startsWith("/kitchen"),
        },
        {
          name: "Menu & Katalog",
          href: "/admin/menu",
          icon: Package,
          isActive: currentPath.startsWith("/admin/menu"),
        },
        {
          name: "Reports",
          href: "/admin/laporan",
          icon: BarChart3,
          isActive: currentPath.startsWith("/admin/laporan"),
        },
        {
          name: "Settings",
          href: "/admin/settings",
          icon: Settings,
          isActive:
            currentPath.startsWith("/admin/settings") ||
            currentPath.startsWith("/admin/pembayaran"),
        },
      ];

  return (
    <aside className="flex h-full w-[240px] shrink-0 flex-col justify-between overflow-y-auto border-r border-[#ECEDF0] bg-[#FAFAFA] select-none">
      {/* Top Section */}
      <div className="flex flex-col gap-4 pt-[19px] pb-8">
        {/* Brand */}
        <div className="flex h-[31px] items-center gap-2.5 px-[14px]">
          <div className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[8px] bg-[#09090B]">
            <svg
              className="h-4 w-4 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="4" width="18" height="6" rx="2" />
              <path d="M5 10v10" />
              <path d="M19 10v10" />
              <path d="M9 14h6" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="text-[14px] leading-tight font-semibold tracking-[-0.3px] text-[#09090B]">
              JaMeja
            </span>
            <span className="text-[10.5px] leading-tight font-medium text-[#71717A]">
              {effectiveBrandSubtitle}
            </span>
          </div>
        </div>

        {/* Search */}
        <div className="px-[14px]">
          <div className="border-specular-neutral flex h-[36px] w-full items-center justify-between rounded-[10px] bg-[#F4F4F5] px-2.5 text-[#71717A]">
            <div className="flex items-center gap-2">
              <Search className="h-[15px] w-[15px] text-[#71717A]" />
              <span className="text-[12px] text-[#71717A]">{effectiveSearchPlaceholder}</span>
            </div>
            <div className="flex items-center">
              <span className="border-specular-neutral rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#71717A] shadow-2xs">
                ⌘ K
              </span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex flex-col gap-1 px-[14px]">
          <span className="px-1 py-1 text-[11px] font-semibold tracking-[0.7px] text-[#A1A1AA]">
            {effectiveSectionLabel}
          </span>

          <nav className="flex flex-col gap-1 py-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              if (item.isActive) {
                return (
                  <div
                    key={item.name}
                    className="border-specular-primary flex h-[34px] w-full cursor-default items-center gap-2.5 rounded-[9px] px-2.5 text-white transition-transform"
                    style={{
                      background: "linear-gradient(135deg, #525252 1%, #0A0A0A 58%, #0A0A0A 100%)",
                    }}
                  >
                    <Icon className="h-[15px] w-[15px] shrink-0 text-white" />
                    <span className="text-[12.5px] font-medium tracking-tight">{item.name}</span>
                  </div>
                );
              }

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className="flex h-[34px] w-full items-center gap-2.5 rounded-[9px] px-2.5 text-[#71717A] transition-colors hover:bg-black/[0.04] hover:text-[#09090B] active:bg-black/[0.07]"
                >
                  <Icon className="h-[15px] w-[15px] shrink-0" />
                  <span className="text-[12.5px] font-medium tracking-tight">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* User Footer */}
      <div className="p-[10px_14px_16px_14px]">
        <div className="flex h-[40px] w-full items-center justify-between">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-[#18181B] text-[11px] font-semibold text-white">
              AR
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-[12.5px] leading-tight font-semibold text-[#09090B]">
                Ana R.
              </span>
              <span className="truncate text-[10.5px] leading-tight font-normal text-[#71717A]">
                {effectiveUserRole}
              </span>
            </div>
          </div>

          {effectiveShowLogout && (
            <Link
              href={"/auth/login?logout=1" as Route}
              title="Keluar / Logout"
              className="flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-[6px] text-[#71717A] transition-colors hover:bg-black/[0.04] hover:text-[#09090B]"
            >
              <LogOut className="h-[14px] w-[14px]" />
            </Link>
          )}
        </div>
      </div>
    </aside>
  );
}
