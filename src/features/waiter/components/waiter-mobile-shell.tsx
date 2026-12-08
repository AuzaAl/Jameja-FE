"use client";

import type { ReactNode, CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { Menu, Plus, Check, Bell, Lock, LogOut } from "lucide-react";
import { useSessionProfile } from "@/features/admin/components/use-session-profile";
import { PosSidebarNavigation } from "@/features/pos/components/pos-sidebar-navigation";
import { useUiStore } from "@/stores/ui-store";
import { cn } from "@/lib/utils";

export type WaiterTabId = "meja" | "order" | "siap" | "panggil";

interface WaiterMobileShellProps {
  children: ReactNode;
  headerTitle?: string;
  headerMeta?: string;
  activeTab?: WaiterTabId;
  readyCount?: number;
  callCount?: number;
  hideHeader?: boolean;
  hideBottomNav?: boolean;
  customHeader?: ReactNode;
}

export const WAITER_CARD_BORDER: CSSProperties = {
  background:
    "linear-gradient(#FFFFFF, #FFFFFF) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.10) 100%) border-box",
  border: "1px solid transparent",
};

export const WAITER_BLUE_BORDER: CSSProperties = {
  background:
    "linear-gradient(#EFF6FF, #EFF6FF) padding-box, linear-gradient(to bottom, #2563EB 0%, rgba(37,99,235,0.10) 100%) border-box",
  border: "1px solid transparent",
};

export const WAITER_PRIMARY_BTN_STYLE: CSSProperties = {
  background:
    "linear-gradient(135deg, #525252 0%, #0A0A0A 100%) padding-box, linear-gradient(to bottom, rgba(255,255,255,0.50) 0%, rgba(255,255,255,0.05) 100%) border-box",
  border: "1px solid transparent",
};

export function WaiterMobileShell({
  children,
  headerTitle,
  headerMeta,
  activeTab = "meja",
  readyCount = 0,
  callCount = 0,
  hideHeader = false,
  hideBottomNav = false,
  customHeader,
}: WaiterMobileShellProps) {
  const sidebarOpen = useUiStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUiStore((s) => s.setSidebarOpen);
  const profile = useSessionProfile();

  const activeSidebarItem =
    activeTab === "order"
      ? "waiter-order"
      : activeTab === "siap"
        ? "waiter-siap"
        : activeTab === "panggil"
          ? "waiter-panggil"
          : "waiter-meja";

  const navTabs: Array<{
    id: WaiterTabId;
    label: string;
    mobileLabel: string;
    href: Route;
    icon: React.ComponentType<{ className?: string }>;
    badgeCount?: number;
    badgeTone?: "ready" | "call";
  }> = [
    {
      id: "meja",
      label: "Denah Meja",
      mobileLabel: "Meja",
      href: "/waiter/meja" as Route,
      icon: Menu,
    },
    {
      id: "order",
      label: "Bantu Order",
      mobileLabel: "Order",
      href: "/waiter/order" as Route,
      icon: Plus,
    },
    {
      id: "siap",
      label: "Siap Antar",
      mobileLabel: `Siap (${readyCount})`,
      href: "/waiter/siap-antar" as Route,
      icon: Check,
      badgeCount: readyCount,
      badgeTone: "ready",
    },
    {
      id: "panggil",
      label: "Panggilan",
      mobileLabel: `Panggil (${callCount})`,
      href: "/waiter/panggilan" as Route,
      icon: Bell,
      badgeCount: callCount,
      badgeTone: "call",
    },
  ];

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#F5F6F8] font-sans antialiased select-none">
      {/* Shared POS/Waiter Collapsible Sidebar (tablet/desktop navigation consistency) */}
      <PosSidebarNavigation
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeItem={activeSidebarItem}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Bar (Mobile + Horizontal Tablet/Desktop) */}
        {customHeader
          ? customHeader
          : !hideHeader && (
              <header className="shrink-0 border-b border-[#E4E4E7] bg-white">
                <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-6">
                  {/* Left: Sidebar Trigger + Live Identity */}
                  <div className="flex min-w-0 items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSidebarOpen(!sidebarOpen)}
                      title={sidebarOpen ? "Tutup Sidebar" : "Buka Sidebar Navigasi (⌘B)"}
                      aria-label={sidebarOpen ? "Tutup Sidebar" : "Buka Sidebar Navigasi"}
                      data-testid="titlebar-logo-trigger"
                      className="flex size-[34px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[9px] bg-[#131415] shadow-2xs transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none motion-safe:active:scale-95"
                    >
                      <Image
                        src="/images/auth/JamejaLogo.png"
                        alt="JaMeja Waiter"
                        width={34}
                        height={34}
                        className="size-[34px] object-contain"
                      />
                    </button>

                    <div className="flex min-w-0 flex-col leading-tight">
                      <span className="truncate text-[14px] font-semibold text-[#09090B]">
                        JaMeja Waiter
                      </span>
                      <span className="truncate text-[12px] font-normal text-[#71717A]">
                        {profile.name}
                        {profile.outletName ? ` · ${profile.outletName}` : ""}
                      </span>
                    </div>
                  </div>

                  {/* Center: Horizontal Tablet/Desktop Segmented Navigation */}
                  <nav
                    aria-label="Navigasi Waiter"
                    className="hidden items-center gap-1 rounded-[10px] bg-[#F4F4F5] p-[3px] md:flex"
                  >
                    {navTabs.map((tab) => {
                      const Icon = tab.icon;
                      const isActive = tab.id === activeTab;
                      return (
                        <Link
                          key={tab.id}
                          href={tab.href}
                          aria-current={isActive ? "page" : undefined}
                          className={cn(
                            "inline-flex h-[34px] items-center gap-1.5 rounded-[8px] px-3 text-[12.5px] whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none",
                            isActive
                              ? "border-specular-neutral bg-white font-semibold text-[#09090B] shadow-2xs"
                              : "font-medium text-[#52525B] hover:text-[#09090B]",
                          )}
                        >
                          <Icon className="size-3.5" aria-hidden="true" />
                          <span>{tab.label}</span>
                          {typeof tab.badgeCount === "number" && (
                            <span
                              className={cn(
                                "inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10.5px] leading-none font-bold tabular-nums",
                                tab.badgeCount <= 0
                                  ? "bg-[#E4E4E7] text-[#52525B]"
                                  : tab.badgeTone === "call"
                                    ? "bg-rose-600 text-white"
                                    : "bg-[#ECFDF5] text-[#065F46]",
                              )}
                            >
                              {tab.badgeCount}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </nav>

                  {/* Right: Role Badge + Session Lock & Logout */}
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="hidden h-[26px] items-center rounded-full bg-[#EFF6FF] px-2.5 text-[11.5px] font-semibold text-[#2563EB] sm:inline-flex">
                      {profile.shortRoleLabel}
                    </span>

                    <Link
                      href={"/auth/kunci-sesi" as Route}
                      title="Kunci Sesi"
                      aria-label="Kunci Sesi"
                      className="border-specular-neutral flex size-9 items-center justify-center rounded-[9px] bg-white text-[#52525B] shadow-2xs transition hover:bg-[#F4F4F5] hover:text-[#09090B] focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none"
                    >
                      <Lock className="size-4" />
                    </Link>

                    <Link
                      href={"/auth/logout" as Route}
                      title="Keluar Akun"
                      aria-label="Keluar Akun"
                      className="border-specular-neutral flex size-9 items-center justify-center rounded-[9px] bg-white text-[#52525B] shadow-2xs transition hover:bg-rose-50 hover:text-rose-700 focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none"
                    >
                      <LogOut className="size-4" />
                    </Link>
                  </div>
                </div>

                {/* Page Title Strip */}
                {headerTitle && (
                  <div className="border-t border-[#F4F4F5] bg-[#FAFAFB]">
                    <div className="mx-auto flex w-full max-w-[1440px] items-baseline justify-between gap-2 px-4 py-2.5 md:px-6">
                      <h1 className="text-[18px] leading-snug font-semibold tracking-tight text-[#09090B] md:text-[20px]">
                        {headerTitle}
                      </h1>
                      {headerMeta && (
                        <span className="text-[12px] font-medium text-[#52525B] tabular-nums">
                          {headerMeta}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </header>
            )}

        {/* Scrollable Adaptive Page Content */}
        <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</main>

        {/* Mobile-only Bottom Navigation (Hidden on Tablet / Desktop horizontal screens) */}
        {!hideBottomNav && (
          <nav
            aria-label="Navigasi Waiter Mobile"
            className="grid h-[76px] shrink-0 grid-cols-4 gap-1.5 border-t border-[#E4E4E7] bg-white px-3 pt-2.5 pb-3 md:hidden"
          >
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === activeTab;
              return (
                <Link
                  key={tab.id}
                  href={tab.href}
                  style={isActive ? WAITER_BLUE_BORDER : undefined}
                  className={cn(
                    "flex h-[54px] flex-col items-center justify-center gap-1 rounded-[12px] transition-all",
                    isActive ? "text-[#2563EB]" : "text-[#71717A] hover:bg-[#F8F8FA]",
                  )}
                >
                  <Icon
                    className={cn(
                      "size-[18px]",
                      isActive ? "stroke-[2] text-[#2563EB]" : "stroke-[1.75] text-[#71717A]",
                    )}
                  />
                  <span
                    className={cn(
                      "text-[12px] leading-none whitespace-nowrap",
                      isActive ? "font-semibold text-[#2563EB]" : "font-medium text-[#71717A]",
                    )}
                  >
                    {tab.mobileLabel}
                  </span>
                </Link>
              );
            })}
          </nav>
        )}
      </div>
    </div>
  );
}
