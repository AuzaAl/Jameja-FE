"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  LayoutDashboard,
  Package,
  QrCode,
  ReceiptText,
  ChartColumn,
  CreditCard,
  Users,
  Settings,
  Search,
  LogOut,
  PanelLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSessionProfile } from "./use-session-profile";

interface AdminSidebarProps {
  activePath?: string;
  brandSubtitle?: string;
  searchPlaceholder?: string;
  sectionLabel?: string;
  userName?: string;
  userInitials?: string;
  userRole?: string;
  showLogout?: boolean;
}

interface AdminNavItem {
  name: string;
  href: Route;
  icon: React.ComponentType<{ className?: string }>;
  match: (pathname: string) => boolean;
}

const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    name: "Dashboard",
    href: "/admin" as Route,
    icon: LayoutDashboard,
    match: (p) => p === "/admin" || p === "/admin/dashboard",
  },
  {
    name: "Menu & Katalog",
    href: "/admin/menu" as Route,
    icon: Package,
    match: (p) => p.startsWith("/admin/menu"),
  },
  {
    name: "Meja & QR",
    href: "/admin/meja" as Route,
    icon: QrCode,
    match: (p) => p.startsWith("/admin/meja"),
  },
  {
    name: "Transaksi & Sesi",
    href: "/admin/transaksi" as Route,
    icon: ReceiptText,
    match: (p) => p.startsWith("/admin/transaksi"),
  },
  {
    name: "Laporan & Analitik",
    href: "/admin/laporan" as Route,
    icon: ChartColumn,
    match: (p) => p.startsWith("/admin/laporan"),
  },
  {
    name: "Pembayaran & Pajak",
    href: "/admin/pembayaran" as Route,
    icon: CreditCard,
    match: (p) => p.startsWith("/admin/pembayaran"),
  },
  {
    name: "User & Akses",
    href: "/admin/user" as Route,
    icon: Users,
    match: (p) => p.startsWith("/admin/user"),
  },
  {
    name: "Pengaturan Sistem",
    href: "/admin/settings" as Route,
    icon: Settings,
    match: (p) => p.startsWith("/admin/settings"),
  },
];

function getSubtitleForPath(pathname: string): string {
  if (pathname.startsWith("/admin/meja")) return "Denah Meja";
  if (pathname.startsWith("/admin/menu")) return "Menu & Katalog";
  if (pathname.startsWith("/admin/transaksi")) return "Transaksi & Sesi";
  if (pathname.startsWith("/admin/laporan")) return "Laporan & Analitik";
  if (pathname.startsWith("/admin/pembayaran")) return "Pembayaran & Pajak";
  if (pathname.startsWith("/admin/user")) return "User & Akses";
  if (pathname.startsWith("/admin/settings")) return "Pengaturan Sistem";
  return "Manajemen Outlet";
}

export function AdminSidebar({
  activePath,
  brandSubtitle,
  searchPlaceholder = "Search",
  sectionLabel = "NAVIGASI",
  userName,
  userInitials,
  userRole,
  showLogout = true,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const profile = useSessionProfile();
  const effectiveUserName = userName ?? profile.name;
  const effectiveInitials = userInitials ?? profile.initials;
  const effectiveUserRole = userRole ?? profile.roleLabel;
  const currentPath = activePath ?? pathname;

  const [collapsed, setCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (collapsed) {
          setCollapsed(false);
        }
        requestAnimationFrame(() => {
          searchInputRef.current?.focus();
        });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [collapsed]);

  const effectiveBrandSubtitle = brandSubtitle ?? getSubtitleForPath(currentPath);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleItems = normalizedQuery
    ? ADMIN_NAV_ITEMS.filter((item) => item.name.toLowerCase().includes(normalizedQuery))
    : ADMIN_NAV_ITEMS;

  return (
    <aside
      className={cn(
        "flex h-full shrink-0 flex-col justify-between overflow-y-auto border-r border-[#ECEDF0] bg-[#FAFAFA] transition-[width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] select-none",
        collapsed ? "w-[68px]" : "w-[240px]",
      )}
    >
      {/* Top Section */}
      <div className="flex flex-col gap-4 pt-[19px] pb-8">
        {/* Header: Brand + Collapse Toggle */}
        <div
          className={cn(
            "flex h-[31px] items-center px-[14px]",
            collapsed ? "justify-center" : "justify-between",
          )}
        >
          {!collapsed && (
            <Link href={"/admin" as Route} className="flex min-w-0 items-center gap-[10px]">
              <div className="relative flex h-[30px] w-[30px] shrink-0 items-center justify-center overflow-hidden rounded-[8px] bg-[#131415] shadow-2xs">
                <Image
                  src="/images/auth/JamejaLogo.png"
                  alt="JaMeja"
                  width={30}
                  height={30}
                  className="h-[30px] w-[30px] object-contain"
                />
              </div>
              <div className="flex min-w-0 flex-col gap-[1px]">
                <span className="truncate text-[14px] leading-[17px] font-bold tracking-[-0.2px] text-[#09090B]">
                  JaMeja
                </span>
                <span className="truncate text-[10.5px] leading-[13px] font-medium text-[#71717A]">
                  {effectiveBrandSubtitle}
                </span>
              </div>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            title={collapsed ? "Buka sidebar" : "Tutup sidebar"}
            aria-label={collapsed ? "Buka sidebar" : "Tutup sidebar"}
            className="flex h-[26px] w-[26px] shrink-0 cursor-pointer items-center justify-center rounded-[6px] border border-[#E4E4E7] bg-[#F4F4F5] text-[#71717A] transition-colors hover:bg-[#E4E4E7]/70 hover:text-[#09090B]"
          >
            <PanelLeft className="h-[14px] w-[14px]" />
          </button>
        </div>

        {/* Search */}
        {!collapsed ? (
          <div className="px-[14px]">
            <label className="flex h-[36px] w-full cursor-text items-center justify-between rounded-[10px] border border-[#ECEDF0] bg-[#F4F4F5] px-[10px] transition-colors focus-within:border-[#D4D4D8] focus-within:bg-white">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <Search className="h-[14px] w-[14px] shrink-0 text-[#71717A]" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && visibleItems.length > 0) {
                      router.push(visibleItems[0].href);
                      setSearchQuery("");
                    } else if (e.key === "Escape") {
                      setSearchQuery("");
                      searchInputRef.current?.blur();
                    }
                  }}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                  placeholder={searchPlaceholder}
                  className="w-full min-w-0 bg-transparent text-[12px] text-[#18181B] placeholder:text-[#71717A] focus:outline-none"
                />
              </div>
              {!searchFocused && !searchQuery && (
                <span className="shrink-0 rounded-[6px] bg-white px-[6px] py-[3px] text-[10px] leading-none font-medium text-[#71717A] shadow-2xs">
                  ⌘ K
                </span>
              )}
            </label>
          </div>
        ) : (
          <div className="flex justify-center px-[14px]">
            <button
              type="button"
              onClick={() => {
                setCollapsed(false);
                requestAnimationFrame(() => searchInputRef.current?.focus());
              }}
              title="Cari navigasi (⌘K)"
              className="flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-[10px] border border-[#ECEDF0] bg-[#F4F4F5] text-[#71717A] transition-colors hover:bg-[#E4E4E7]/70 hover:text-[#09090B]"
            >
              <Search className="h-[14px] w-[14px]" />
            </button>
          </div>
        )}

        {/* Navigation */}
        <div className="flex flex-col gap-[1px] px-[14px]">
          {!collapsed && (
            <span className="px-[2px] py-[2px] text-[11px] leading-[13px] font-bold tracking-[0.6px] text-[#5F7261]">
              {sectionLabel}
            </span>
          )}

          <nav className="relative flex flex-col gap-1 py-[6px]" aria-label="Admin Navigation">
            {visibleItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.match(currentPath);

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  title={collapsed ? item.name : undefined}
                  className={cn(
                    "group relative flex h-[34px] w-full items-center gap-[10px] rounded-[8px] transition-colors",
                    collapsed ? "justify-center px-0" : "px-[10px]",
                    isActive
                      ? "font-medium text-white"
                      : "font-normal text-[#18181B] hover:bg-black/[0.04] active:bg-black/[0.07]",
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="admin-sidebar-active-pill"
                      data-testid="admin-sidebar-active-pill"
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      style={{
                        background:
                          "linear-gradient(135deg, #525252 1%, #0A0A0A 58%, #0A0A0A 100%)",
                        boxShadow: "2px 3px 4px rgba(0, 0, 0, 0.25)",
                      }}
                      className="border-specular-primary pointer-events-none absolute inset-0 rounded-[8px]"
                    />
                  )}
                  <Icon
                    className={cn(
                      "relative z-10 h-4 w-4 shrink-0 transition-colors duration-150",
                      isActive ? "text-white" : "text-[#71717A] group-hover:text-[#18181B]",
                    )}
                  />
                  {!collapsed && (
                    <span className="relative z-10 truncate text-[13px] leading-4">
                      {item.name}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* User Footer */}
      <div className="px-[10px] pt-[10px] pb-[12px]">
        <div
          className={cn(
            "flex h-[40px] w-full items-center",
            collapsed ? "justify-center" : "justify-between gap-[9px] px-[4px]",
          )}
        >
          <div className="flex min-w-0 items-center gap-[9px]">
            <div className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-[#18181B] text-[11px] font-bold text-white">
              {effectiveInitials}
            </div>
            {!collapsed && (
              <div className="flex min-w-0 flex-col gap-[1px]">
                <span className="truncate text-[12.5px] leading-[15px] font-semibold text-[#09090B]">
                  {effectiveUserName}
                </span>
                <span className="truncate text-[10.5px] leading-[13px] font-medium text-[#71717A]">
                  {effectiveUserRole}
                </span>
              </div>
            )}
          </div>

          {!collapsed && showLogout && (
            <Link
              href={"/auth/login?logout=1" as Route}
              title="Keluar / Logout"
              className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-[6px] text-[#71717A] transition-colors hover:bg-black/[0.04] hover:text-[#09090B]"
            >
              <LogOut className="h-[14px] w-[14px]" />
            </Link>
          )}
        </div>
      </div>
    </aside>
  );
}
