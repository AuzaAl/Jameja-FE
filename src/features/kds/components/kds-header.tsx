"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Route } from "next";
import { useUiStore } from "@/stores/ui-store";
import { LiveClock } from "@/features/display/components/live-clock";
import { cn } from "@/lib/utils";

interface KdsHeaderProps {
  currentTab: "order-baru" | "preparing" | "ready" | "history";
}

export function KdsHeader({ currentTab }: KdsHeaderProps) {
  const pathname = usePathname();
  const sidebarOpen = useUiStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUiStore((s) => s.setSidebarOpen);

  const routeLabel =
    currentTab === "order-baru"
      ? "/ Order Baru"
      : currentTab === "preparing"
        ? "/ Preparing"
        : currentTab === "ready"
          ? "/ Ready"
          : "/ Riwayat";

  return (
    <header className="flex min-h-[72px] shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-6 py-2 select-none">
      {/* Title Leading: Sidebar Toggle Button + Breadcrumb */}
      <div className="flex items-center">
        <div
          aria-hidden={sidebarOpen}
          className={cn(
            "flex items-center overflow-hidden motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]",
            sidebarOpen
              ? "pointer-events-none mr-0 max-w-0 opacity-0"
              : "mr-3 max-w-[48px] opacity-100",
          )}
        >
          <button
            type="button"
            tabIndex={sidebarOpen ? -1 : 0}
            onClick={() => setSidebarOpen(true)}
            title="Buka Sidebar Navigasi (⌘B)"
            aria-label="Buka Sidebar Navigasi"
            data-testid="titlebar-logo-trigger"
            className="flex size-[30px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[8px] bg-[#131415] shadow-2xs transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-safe:active:scale-95"
          >
            <Image
              src="/images/auth/JamejaLogo.png"
              alt="JaMeja"
              width={30}
              height={30}
              className="size-[30px] object-contain"
            />
          </button>
          <div className="ml-3 h-3.5 w-px shrink-0 bg-border" />
        </div>

        {/* Breadcrumb Links */}
        <div className="flex items-center gap-1.5 text-sm">
          <span className="font-medium text-muted-foreground">Kitchen / Bar</span>
          <span className="font-semibold text-foreground">{routeLabel}</span>
        </div>

        {/* View Switcher Quick Links */}
        <nav aria-label="Tampilan Kitchen" className="ml-4 hidden items-center gap-1 sm:flex">
          <Link
            href="/kitchen"
            className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
              pathname === "/kitchen"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            Order Baru
          </Link>
          <Link
            href="/kitchen/preparing"
            className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
              pathname === "/kitchen/preparing"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            Preparing
          </Link>
          <Link
            href="/kitchen/ready"
            className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
              pathname === "/kitchen/ready"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            Siap Diantar
          </Link>
          <Link
            href={"/kitchen/history" as Route}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
              pathname === "/kitchen/history"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            Riwayat
          </Link>
        </nav>
      </div>

      {/* Title Trailing: Isolated Live Clock */}
      <LiveClock />
    </header>
  );
}
