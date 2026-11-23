"use client";

import type { ReactNode, CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { Menu, Plus, Check, Bell } from "lucide-react";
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
  readyCount = 3,
  callCount = 2,
  hideHeader = false,
  hideBottomNav = false,
  customHeader,
}: WaiterMobileShellProps) {
  const navTabs: Array<{
    id: WaiterTabId;
    label: string;
    href: Route;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "meja", label: "Meja", href: "/waiter/meja" as Route, icon: Menu },
    { id: "order", label: "Order", href: "/waiter/order" as Route, icon: Plus },
    {
      id: "siap",
      label: `Siap (${readyCount})`,
      href: "/waiter/siap-antar" as Route,
      icon: Check,
    },
    {
      id: "panggil",
      label: `Panggil (${callCount})`,
      href: "/waiter/panggilan" as Route,
      icon: Bell,
    },
  ];

  return (
    <div className="flex min-h-dvh w-full justify-center bg-[#F1F5F9] font-sans antialiased select-none sm:py-4">
      <div className="relative flex min-h-dvh w-full max-w-[390px] flex-col overflow-hidden bg-[#F8F8FA] sm:min-h-[844px] sm:rounded-[24px] sm:border sm:border-[#E4E4E7] sm:shadow-xl">
        {/* Top Header */}
        {customHeader
          ? customHeader
          : !hideHeader && (
              <header className="shrink-0 border-b border-[#E4E4E7] bg-white px-4 pt-4 pb-3.5">
                {/* Brand Bar */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-[30px] shrink-0 items-center justify-center overflow-hidden rounded-[8px] bg-[#131415]">
                      <Image
                        src="/images/auth/JamejaLogo.png"
                        alt="JaMeja Waiter"
                        width={30}
                        height={30}
                        className="size-[30px] object-contain"
                      />
                    </div>
                    <div className="flex flex-col leading-tight">
                      <span className="text-[14px] font-semibold text-[#09090B]">
                        JaMeja Waiter
                      </span>
                      <span className="text-[12px] font-normal text-[#71717A]">
                        Rudi H. · Senopati #01
                      </span>
                    </div>
                  </div>

                  <span className="inline-flex h-[23px] items-center rounded-full bg-[#EFF6FF] px-2.5 text-[12px] font-semibold text-[#2563EB]">
                    Shift Pagi
                  </span>
                </div>

                {/* Page Title Row */}
                {headerTitle && (
                  <div className="mt-3 flex items-baseline justify-between">
                    <h1 className="text-[20px] leading-snug font-semibold tracking-tight text-[#09090B]">
                      {headerTitle}
                    </h1>
                    {headerMeta && (
                      <span className="text-[12px] font-medium text-[#64748B]">{headerMeta}</span>
                    )}
                  </div>
                )}
              </header>
            )}

        {/* Scrollable Page Content */}
        <main className="flex flex-1 flex-col overflow-y-auto">{children}</main>

        {/* Bottom Navigation (76px) */}
        {!hideBottomNav && (
          <nav className="grid h-[76px] shrink-0 grid-cols-4 gap-1.5 border-t border-[#E4E4E7] bg-white px-3 pt-2.5 pb-3">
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
                    {tab.label}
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
