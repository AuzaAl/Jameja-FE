"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  Store,
  Armchair,
  ReceiptText,
  ChefHat,
  Clock,
  LogOut,
  Search,
  PanelLeft,
  Bell,
  CheckCircle2,
  Wine,
} from "lucide-react";
import type { Route } from "next";
import { useSessionProfile } from "@/features/admin/components/use-session-profile";
import { cn } from "@/lib/utils";

export type PosSidebarActiveItem =
  | "pos"
  | "tables"
  | "orders"
  | "kitchen"
  | "bar"
  | "shift"
  | "waiter-meja"
  | "waiter-order"
  | "waiter-siap"
  | "waiter-panggil"
  | "dashboard"
  | "inventory"
  | "reports"
  | "settings";

interface PosSidebarNavigationProps {
  isOpen: boolean;
  onClose?: () => void;
  activeItem?: PosSidebarActiveItem;
  subtitle?: string;
}

const NAV_ITEMS: Array<{
  id: string;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  href: Route;
}> = [
  {
    id: "pos",
    label: "POS / Order Builder",
    subtitle: "Order Builder",
    icon: Store,
    href: "/pos/order/baru" as Route,
  },
  {
    id: "tables",
    label: "Denah Meja",
    subtitle: "Denah Meja",
    icon: Armchair,
    href: "/pos" as Route,
  },
  {
    id: "orders",
    label: "Daftar Order",
    subtitle: "Daftar Order",
    icon: ReceiptText,
    href: "/pos/transaksi" as Route,
  },
  {
    id: "kitchen",
    label: "Kitchen Display",
    subtitle: "Kitchen Display",
    icon: ChefHat,
    href: "/kitchen" as Route,
  },
  {
    id: "shift",
    label: "Tutup Shift",
    subtitle: "Tutup Shift",
    icon: Clock,
    href: "/pos/shift" as Route,
  },
];

const WAITER_NAV_ITEMS: Array<{
  id: string;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  href: Route;
}> = [
  {
    id: "waiter-meja",
    label: "Operasional Meja",
    subtitle: "Operasional Waiter",
    icon: Armchair,
    href: "/waiter/meja" as Route,
  },
  {
    id: "waiter-order",
    label: "Bantu Order",
    subtitle: "Input Order",
    icon: Store,
    href: "/waiter/order" as Route,
  },
  {
    id: "waiter-siap",
    label: "Siap Antar",
    subtitle: "Siap Antar",
    icon: CheckCircle2,
    href: "/waiter/siap-antar" as Route,
  },
  {
    id: "waiter-panggil",
    label: "Panggilan Tamu",
    subtitle: "Panggilan Tamu",
    icon: Bell,
    href: "/waiter/panggilan" as Route,
  },
  {
    id: "kitchen",
    label: "Kitchen Display",
    subtitle: "Kitchen Display",
    icon: ChefHat,
    href: "/kitchen" as Route,
  },
  {
    id: "bar",
    label: "Bar Display",
    subtitle: "Bar Display",
    icon: Wine,
    href: "/bar" as Route,
  },
  {
    id: "tables",
    label: "Denah Floor POS",
    subtitle: "Denah Meja",
    icon: ReceiptText,
    href: "/pos" as Route,
  },
];

export function PosSidebarNavigation({
  isOpen,
  onClose,
  activeItem,
  subtitle,
}: PosSidebarNavigationProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [navSearch, setNavSearch] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const profile = useSessionProfile();

  const isWaiterSession = profile.role === "waiter";
  const displayInitials = profile.role ? profile.initials : "AR";
  const displayName = profile.role ? profile.name : "Ana R.";
  const displayRoleLabel = profile.role ? profile.shortRoleLabel : "Kasir";

  // Resolve active item from explicit prop or current pathname
  const resolvedActive: string = (() => {
    if (activeItem) {
      return activeItem;
    }
    if (pathname?.startsWith("/waiter/order")) return "waiter-order";
    if (pathname?.startsWith("/waiter/siap-antar")) return "waiter-siap";
    if (pathname?.startsWith("/waiter/panggilan")) return "waiter-panggil";
    if (pathname?.startsWith("/waiter")) return "waiter-meja";
    if (pathname?.startsWith("/pos/order")) return "pos";
    if (pathname?.startsWith("/pos/transaksi")) return "orders";
    if (pathname?.startsWith("/pos/shift")) return "shift";
    if (pathname?.startsWith("/bar")) return isWaiterSession ? "bar" : "kitchen";
    if (pathname?.startsWith("/kitchen")) return "kitchen";
    return "tables";
  })();

  const roleAwareItems = isWaiterSession ? WAITER_NAV_ITEMS : NAV_ITEMS;

  const brandSubtitle =
    subtitle ??
    (pathname?.startsWith("/bar")
      ? "Bar Station"
      : (roleAwareItems.find((item) => item.id === resolvedActive)?.subtitle ??
        (isWaiterSession ? "Operasional Waiter" : "Denah Meja")));

  const filteredItems = navSearch.trim()
    ? roleAwareItems.filter((item) =>
        item.label.toLowerCase().includes(navSearch.trim().toLowerCase()),
      )
    : roleAwareItems;

  // ⌘K / Ctrl+K focuses the sidebar search input when sidebar is open
  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <aside
      aria-hidden={!isOpen}
      className={cn(
        "h-full shrink-0 overflow-hidden bg-[#FAFAFA] transition-[width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] select-none dark:bg-zinc-950",
        isOpen ? "w-[240px] border-r border-[#E4E4E7] dark:border-zinc-800" : "w-0 border-r-0",
      )}
    >
      <div
        data-testid="pos-sidebar-inner"
        className={cn(
          "flex h-full w-[240px] flex-col justify-between transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
          isOpen ? "translate-x-0" : "pointer-events-none -translate-x-full",
        )}
      >
        {/* Top Section: Brand, Search & WORKSPACE Nav */}
        <div className="flex w-[240px] flex-col gap-4 pt-[19px] pb-8">
          {/* Header Row (240x31, px-14px) */}
          <div className="flex h-[31px] items-center justify-between px-[14px]">
            <Link
              href={(isWaiterSession ? "/waiter" : "/pos") as Route}
              className="flex items-center gap-[10px]"
            >
              <div className="relative flex size-[30px] shrink-0 items-center justify-center overflow-hidden rounded-[8px] bg-[#131415] shadow-2xs">
                <Image
                  src="/images/auth/JamejaLogo.png"
                  alt="JaMeja"
                  width={30}
                  height={30}
                  className="size-[30px] object-contain"
                />
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-[14px] font-semibold tracking-tight text-[#09090B] dark:text-zinc-100">
                  JaMeja
                </span>
                <span className="mt-[2px] text-[10.5px] font-normal text-[#71717A]">
                  {brandSubtitle}
                </span>
              </div>
            </Link>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                title="Tutup Sidebar"
                aria-label="Tutup Sidebar"
                className="border-specular-neutral flex size-[26px] shrink-0 cursor-pointer items-center justify-center rounded-[7px] bg-[#F4F4F5] text-[#71717A] transition hover:bg-white hover:text-[#09090B] active:scale-95 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                <PanelLeft className="size-[14px]" />
              </button>
            )}
          </div>

          {/* Search Input (212x36, px-14px wrapper) */}
          <div className="px-[14px]">
            <div className="border-specular-neutral flex h-[36px] w-full items-center justify-between gap-2 rounded-[10px] bg-[#F4F4F5] px-[10px] transition focus-within:bg-white dark:bg-zinc-900">
              <div className="flex min-w-0 flex-1 items-center gap-[8px]">
                <Search className="size-[14px] shrink-0 text-[#8C929E]" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={navSearch}
                  onChange={(e) => setNavSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && filteredItems.length > 0) {
                      router.push(filteredItems[0].href);
                      setNavSearch("");
                    } else if (e.key === "Escape") {
                      setNavSearch("");
                      searchInputRef.current?.blur();
                    }
                  }}
                  placeholder="Search"
                  className="w-full min-w-0 bg-transparent text-[12.5px] text-[#09090B] placeholder:text-[#8C929E] focus:outline-none dark:text-zinc-100"
                />
              </div>
              <kbd className="border-specular-neutral inline-flex h-[19px] shrink-0 items-center rounded-[5px] bg-white px-[6px] font-mono text-[10.5px] font-medium whitespace-nowrap text-[#71717A] shadow-[0_1px_1px_rgba(0,0,0,0.04)] dark:bg-zinc-800 dark:text-zinc-300">
                ⌘ K
              </kbd>
            </div>
          </div>

          {/* Navigation Section */}
          <div className="flex flex-col gap-[1px] px-[14px]">
            <span className="px-[2px] text-[11px] font-semibold tracking-[0.06em] text-[#71717A] uppercase">
              WORKSPACE
            </span>

            <nav className="relative flex flex-col gap-[4px] py-[6px]">
              {filteredItems.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === resolvedActive;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className={cn(
                      "relative flex h-[34px] items-center gap-[10px] rounded-[8px] px-[10px] text-sm transition-colors",
                      isActive
                        ? "font-semibold text-white"
                        : "font-medium text-[#18181B] hover:bg-black/[0.04] dark:text-zinc-200 dark:hover:bg-zinc-800/80",
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="pos-sidebar-active-pill"
                        data-testid="sidebar-active-pill"
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        style={{
                          background: "linear-gradient(135deg, #525252 1%, #0A0A0A 58%)",
                        }}
                        className="border-specular-primary pointer-events-none absolute inset-0 rounded-[8px] shadow-[0_2px_6px_rgba(10,10,10,0.18)]"
                      />
                    )}
                    <Icon
                      className={cn(
                        "relative z-10 size-[16px] shrink-0 transition-colors duration-150",
                        isActive ? "text-white" : "text-[#71717A]",
                      )}
                    />
                    <span className="relative z-10 truncate">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Bottom User Profile Section (240x62) */}
        <div className="w-[240px] px-[10px] pt-[10px] pb-[12px]">
          <div className="flex h-[40px] items-center justify-between rounded-[10px] px-[4px] transition-colors hover:bg-black/[0.04] dark:hover:bg-zinc-800">
            <div
              title={`${displayName} · ${profile.roleLabel}`}
              className="flex min-w-0 items-center gap-[9px]"
            >
              <div className="flex size-[26px] shrink-0 items-center justify-center rounded-full bg-[#18181B] text-[11px] font-semibold text-white">
                {displayInitials}
              </div>
              <div className="flex min-w-0 flex-col leading-none">
                <span className="truncate text-xs font-semibold text-[#09090B] dark:text-zinc-100">
                  {displayName}
                </span>
                <span className="mt-[2px] truncate text-[11px] font-normal text-[#71717A]">
                  {displayRoleLabel}
                </span>
              </div>
            </div>

            <Link
              href={"/auth/logout" as Route}
              title="Keluar / Ganti Shift"
              className="flex size-7 items-center justify-center rounded-md text-[#71717A] transition-colors hover:text-[#09090B] dark:hover:text-zinc-100"
            >
              <LogOut className="size-[14px]" />
            </Link>
          </div>
        </div>
      </div>
    </aside>
  );
}
