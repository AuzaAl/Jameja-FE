"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  Store,
  Grid3X3,
  Receipt,
  ChefHat,
  Box,
  BarChart3,
  Settings,
  LogOut,
  PanelLeftClose,
} from "lucide-react";
import type { Route } from "next";
import { cn } from "@/lib/utils";

interface PosSidebarNavigationProps {
  isOpen: boolean;
  onClose?: () => void;
  activeItem?:
    "dashboard" | "pos" | "tables" | "orders" | "kitchen" | "inventory" | "reports" | "settings";
}

export function PosSidebarNavigation({
  isOpen,
  onClose,
  activeItem = "tables",
}: PosSidebarNavigationProps) {
  const NAV_ITEMS: Array<{
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    href: Route;
    isActive?: boolean;
  }> = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      href: "/admin" as Route,
      isActive: activeItem === "dashboard",
    },
    {
      id: "pos",
      label: "POS",
      icon: Store,
      href: "/pos/order/baru" as Route,
      isActive: activeItem === "pos",
    },
    {
      id: "tables",
      label: "Tables",
      icon: Grid3X3,
      href: "/pos" as Route,
      isActive: activeItem === "tables",
    },
    {
      id: "orders",
      label: "Orders",
      icon: Receipt,
      href: "/pos/transaksi" as Route,
      isActive: activeItem === "orders",
    },
    {
      id: "kitchen",
      label: "Kitchen Display",
      icon: ChefHat,
      href: "/kitchen" as Route,
      isActive: activeItem === "kitchen",
    },
    {
      id: "inventory",
      label: "Inventory",
      icon: Box,
      href: "/admin/menu" as Route,
      isActive: activeItem === "inventory",
    },
    {
      id: "reports",
      label: "Reports",
      icon: BarChart3,
      href: "/admin/laporan" as Route,
      isActive: activeItem === "reports",
    },
    {
      id: "settings",
      label: "Settings",
      icon: Settings,
      href: "/admin/settings/roles" as Route,
      isActive: activeItem === "settings",
    },
  ];

  return (
    <aside
      className={cn(
        "flex h-full flex-col justify-between border-r border-[#E5E7EB] bg-[#FAFAFA] transition-all duration-200 select-none dark:border-zinc-800 dark:bg-zinc-950",
        isOpen ? "w-[240px] shrink-0" : "w-0 overflow-hidden border-r-0",
      )}
    >
      {/* Top Section: Brand & Nav Items */}
      <div className="w-[240px]">
        {/* Brand Logo & Name & Close Button */}
        <div className="flex items-center justify-between px-4 pt-5 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-[30px] shrink-0 items-center justify-center rounded-[8px] bg-[#0A0B0C] text-white shadow-xs">
              {/* Custom mini table logo */}
              <div className="grid grid-cols-2 gap-0.5">
                <span className="size-1.5 rounded-xs bg-white" />
                <span className="size-1.5 rounded-xs bg-white/70" />
                <span className="size-1.5 rounded-xs bg-white/70" />
                <span className="size-1.5 rounded-xs bg-white" />
              </div>
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-[14px] font-semibold tracking-tight text-[#09090B] dark:text-zinc-100">
                JaMeja
              </span>
              <span className="text-[10.5px] font-medium text-[#71717A]">Denah Meja</span>
            </div>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              title="Tutup Sidebar"
              className="flex size-7 items-center justify-center rounded-lg text-[#71717A] transition hover:bg-black/5 hover:text-[#09090B] dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <PanelLeftClose className="size-4" />
            </button>
          )}
        </div>

        {/* WORKSPACE Section Label */}
        <div className="px-4 pt-4 pb-1">
          <span className="text-[11px] font-semibold tracking-[0.7px] text-[#71717A] uppercase">
            WORKSPACE
          </span>
        </div>

        {/* Nav Items List */}
        <nav className="space-y-0.5 px-2.5 py-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition-all ${
                  item.isActive
                    ? "border border-[#E5E7EB]/80 bg-white font-semibold text-[#0F172A] shadow-xs dark:border-zinc-700 dark:bg-card dark:text-zinc-100"
                    : "text-[#64748B] hover:bg-black/5 hover:text-[#0F172A] dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                }`}
              >
                <Icon
                  className={`size-4 ${item.isActive ? "text-[#0F172A] dark:text-zinc-100" : "text-[#94A3B8]"}`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom User Profile Section */}
      <div className="w-[240px] border-t border-[#F1F5F9] p-3 dark:border-zinc-800">
        <div className="flex items-center justify-between rounded-xl px-2 py-1.5 transition-colors hover:bg-black/5 dark:hover:bg-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#0A0B0C] text-[11px] font-semibold text-white">
              AR
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-xs font-semibold text-[#0F172A] dark:text-zinc-100">
                Ana R.
              </span>
              <span className="text-[10.5px] text-[#71717A]">Shift - Counter</span>
            </div>
          </div>
          <Link
            href={"/auth/logout" as Route}
            title="Keluar / Ganti Shift"
            className="text-[#94A3B8] transition-colors hover:text-[#0F172A] dark:hover:text-zinc-100"
          >
            <LogOut className="size-4" />
          </Link>
        </div>
      </div>
    </aside>
  );
}
