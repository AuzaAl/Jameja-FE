"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Route } from "next";
import type { DisplayTicketStatus } from "@/features/display/use-station-board";
import { cn } from "@/lib/utils";

export interface DisplayNavTabItem {
  href: Route;
  label: string;
  status: DisplayTicketStatus;
  count: number;
}

interface DisplayNavTabsProps {
  ariaLabel: string;
  items: DisplayNavTabItem[];
}

function getInactiveBadgeClasses(status: DisplayTicketStatus, count: number): string {
  if (count <= 0) {
    return "bg-muted text-muted-foreground";
  }

  switch (status) {
    case "new":
      return "bg-rose-600 text-white";
    case "preparing":
      return "bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-300";
    case "ready":
      return "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-300";
    case "served":
      return "bg-muted text-muted-foreground";
  }
}

export function DisplayNavTabs({ ariaLabel, items }: DisplayNavTabsProps) {
  const pathname = usePathname();

  return (
    <nav aria-label={ariaLabel} className="flex flex-wrap items-center gap-2">
      {items.map((item) => {
        const isActive = pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-[length:var(--fs-kds-cta)] font-semibold transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-safe:active:scale-[0.98]",
              isActive
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <span>{item.label}</span>
            <span
              className={cn(
                "inline-flex h-[24px] min-w-[24px] items-center justify-center rounded-full px-1.5 text-[length:var(--fs-kds-meta)] leading-none font-bold tabular-nums",
                isActive
                  ? "bg-white/20 text-primary-foreground"
                  : getInactiveBadgeClasses(item.status, item.count),
              )}
              aria-label={`${item.count} item`}
            >
              {item.count}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
