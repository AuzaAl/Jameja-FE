"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  Store,
  Grid3X3,
  Receipt,
  UtensilsCrossed,
  Box,
  BarChart3,
  Settings,
  LogOut,
} from "lucide-react";
import type { Route } from "next";

interface PosSidebarNavigationProps {
  isOpen: boolean;
  onClose?: () => void;
}

export function PosSidebarNavigation({ isOpen }: PosSidebarNavigationProps) {
  const NAV_ITEMS: Array<{
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    href: Route;
    isActive?: boolean;
  }> = [
    {
      label: "Dashboard",
      icon: LayoutDashboard,
      href: "/admin" as Route,
    },
    {
      label: "POS",
      icon: Store,
      href: "/pos" as Route,
    },
    {
      label: "Tables",
      icon: Grid3X3,
      href: "/pos" as Route,
      isActive: true, // Currently on Tables Floor Plan
    },
    {
      label: "Orders",
      icon: Receipt,
      href: "/pos/minta-bill" as Route,
    },
    {
      label: "Kitchen Display",
      icon: UtensilsCrossed,
      href: "/kitchen" as Route,
    },
    {
      label: "Inventory",
      icon: Box,
      href: "/admin/inventory" as Route,
    },
    {
      label: "Reports",
      icon: BarChart3,
      href: "/admin/reports" as Route,
    },
    {
      label: "Settings",
      icon: Settings,
      href: "/admin/settings/roles" as Route,
    },
  ];

  if (!isOpen) return null;

  return (
    <aside className="flex h-full w-[240px] shrink-0 flex-col justify-between border-r border-[#E5E7EB] bg-[#FAFAFA] select-none">
      {/* Top Section: Brand & Nav Items */}
      <div>
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-2.5 px-4 pt-5 pb-3">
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
            <span className="text-[14px] font-bold tracking-tight text-[#09090B]">JaMeja</span>
            <span className="text-[10.5px] font-medium text-[#71717A]">Denah Meja</span>
          </div>
        </div>

        {/* WORKSPACE Section Label */}
        <div className="px-4 pt-4 pb-1">
          <span className="text-[11px] font-bold tracking-[0.7px] text-[#5F7261] uppercase">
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
                    ? "border border-[#E5E7EB]/80 bg-white font-semibold text-[#0F172A] shadow-xs"
                    : "text-[#64748B] hover:bg-black/5 hover:text-[#0F172A]"
                }`}
              >
                <Icon className={`size-4 ${item.isActive ? "text-[#0F172A]" : "text-[#94A3B8]"}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom User Profile Section */}
      <div className="border-t border-[#F1F5F9] p-3">
        <div className="flex items-center justify-between rounded-xl px-2 py-1.5 transition-colors hover:bg-black/5">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#0A0B0C] text-[11px] font-bold text-white">
              AR
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-xs font-bold text-[#0F172A]">Ana R.</span>
              <span className="text-[10px] text-[#71717A]">Shift - Counter</span>
            </div>
          </div>
          <Link
            href={"/auth/logout" as Route}
            title="Keluar / Ganti Shift"
            className="text-[#94A3B8] transition-colors hover:text-[#0F172A]"
          >
            <LogOut className="size-4" />
          </Link>
        </div>
      </div>
    </aside>
  );
}
