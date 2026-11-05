"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  ShoppingBag,
  UtensilsCrossed,
  ChefHat,
  BarChart3,
  Settings,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LogoutIcon } from "@/components/icons/animated";
import { cn } from "@/lib/utils";

interface PosSidebarNavigationProps {
  isOpen: boolean;
  onClose: () => void;
  staffName?: string;
  roleName?: string;
}

interface NavItem {
  name: string;
  href: Route;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

export function PosSidebarNavigation({
  isOpen,
  onClose,
  staffName = "Kasir Operasional",
  roleName = "Kasir & Waiter",
}: PosSidebarNavigationProps) {
  const pathname = usePathname();

  const NAV_ITEMS: NavItem[] = [
    {
      name: "Table Floor Plan",
      href: "/pos" as Route,
      icon: LayoutGrid,
      badge: "Active",
    },
    {
      name: "Kasir Pembayaran",
      href: "/pos/bayar" as Route,
      icon: ShoppingBag,
    },
    {
      name: "Inbox Panggilan & Bill",
      href: "/pos/minta-bill" as Route,
      icon: UtensilsCrossed,
    },
    {
      name: "Kitchen Display (KDS)",
      href: "/kitchen" as Route,
      icon: ChefHat,
    },
    {
      name: "Laporan & Shift",
      href: "/admin/laporan" as Route,
      icon: BarChart3,
    },
    {
      name: "Matriks Hak Akses (Role)",
      href: "/admin/settings/roles" as Route,
      icon: Settings,
    },
  ];

  if (!isOpen) return null;

  return (
    <aside className="fixed inset-y-0 left-0 z-50 flex w-64 animate-in flex-col border-r border-border bg-white shadow-xl transition-all duration-200 slide-in-from-left dark:bg-card">
      {/* Brand Header */}
      <div className="flex h-13 items-center justify-between border-b border-border/80 px-4">
        <div className="flex items-center gap-2.5">
          <div className="flex size-7 items-center justify-center rounded-lg bg-[#075A14] text-xs font-bold text-white">
            J
          </div>
          <div>
            <span className="text-sm font-bold tracking-tight text-foreground">Jameja POS</span>
            <span className="block text-[10px] text-muted-foreground">Staff Terminal</span>
          </div>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="size-7 p-0 text-muted-foreground hover:text-foreground"
        >
          <X className="size-4" />
        </Button>
      </div>

      {/* Nav List */}
      <div className="flex-1 space-y-1 p-3">
        <p className="px-2 pb-1 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
          Modul Operasional
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn(
                "flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition",
                isActive
                  ? "bg-[#075A14]/10 font-semibold text-[#075A14] dark:bg-[#075A14]/25 dark:text-emerald-300"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              )}
            >
              <div className="flex items-center gap-2.5">
                <Icon
                  className={cn(
                    "size-4",
                    isActive ? "text-[#075A14] dark:text-emerald-400" : "text-muted-foreground",
                  )}
                />
                <span>{item.name}</span>
              </div>
              {item.badge && (
                <Badge
                  variant="outline"
                  className="h-4 border-[#075A14]/30 px-1 text-[9px] text-[#075A14] dark:text-emerald-300"
                >
                  {item.badge}
                </Badge>
              )}
            </Link>
          );
        })}
      </div>

      {/* Footer User Profile & Logout */}
      <div className="border-t border-border/80 p-3">
        <div className="flex items-center justify-between rounded-lg bg-muted/40 p-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-foreground">{staffName}</p>
            <p className="text-[10px] text-muted-foreground">{roleName}</p>
          </div>
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="size-7 p-0 text-muted-foreground hover:text-rose-600"
            title="Keluar / Logout"
          >
            <Link href="/auth/logout">
              <LogoutIcon size={14} />
            </Link>
          </Button>
        </div>
      </div>
    </aside>
  );
}
