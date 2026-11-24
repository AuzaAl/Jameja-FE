"use client";

import type { ComponentType, ReactNode } from "react";
import Link from "next/link";
import type { Route } from "next";
import { cn } from "cn";

export interface AppSidebarNavItem {
  id: string;
  label: string;
  href?: Route | string;
  icon?: ComponentType<{ className?: string }>;
  badge?: string | number;
  active?: boolean;
  onClick?: () => void;
}

export interface AppSidebarProps {
  /** Top brand slot (typically <BrandBlock />) */
  brand?: ReactNode;
  /** Optional search input slot below brand */
  searchSlot?: ReactNode;
  /** Primary navigation items */
  items: AppSidebarNavItem[];
  /** Optional footer slot (typically <UserShiftDock />) */
  footer?: ReactNode;
  /** Additional content below nav items */
  extraContent?: ReactNode;
  className?: string;
}

/**
 * 240px quiet-chrome sidebar shell (`#FAFAFA`) with active obsidian `.border-specular-primary` item styling.
 */
export function AppSidebar({
  brand,
  searchSlot,
  items,
  footer,
  extraContent,
  className,
}: AppSidebarProps) {
  return (
    <aside
      className={cn(
        "flex h-full w-[240px] shrink-0 flex-col justify-between border-r border-[#E4E4E7] bg-[#FAFAFA] px-3 py-4 select-none dark:border-zinc-800 dark:bg-zinc-950",
        className,
      )}
    >
      <div className="flex min-h-0 flex-1 flex-col gap-3.5">
        {brand && <div className="px-1">{brand}</div>}

        {searchSlot && <div>{searchSlot}</div>}

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto" aria-label="Sidebar Navigation">
          {items.map((item) => {
            const Icon = item.icon;
            const itemClassName = cn(
              "flex h-9 w-full items-center justify-between gap-2 rounded-[10px] px-2.5 text-[13px] font-medium transition-all focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
              item.active
                ? "border-specular-primary bg-gradient-to-b from-[#3F3F46] to-[#09090B] font-semibold text-white shadow-xs"
                : "text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#09090B] dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100",
            );

            const content = (
              <>
                <span className="flex min-w-0 items-center gap-2.5">
                  {Icon && (
                    <Icon
                      className={cn(
                        "size-4 shrink-0",
                        item.active ? "text-white" : "text-[#71717A] dark:text-zinc-400",
                      )}
                    />
                  )}
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums",
                      item.active
                        ? "bg-white/15 text-white"
                        : "bg-[#E4E4E7]/70 text-[#52525B] dark:bg-zinc-800 dark:text-zinc-300",
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </>
            );

            if (item.href) {
              return (
                <Link
                  key={item.id}
                  href={item.href as Route}
                  onClick={item.onClick}
                  aria-current={item.active ? "page" : undefined}
                  className={itemClassName}
                >
                  {content}
                </Link>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                aria-current={item.active ? "page" : undefined}
                className={cn(itemClassName, "cursor-pointer text-left")}
              >
                {content}
              </button>
            );
          })}
        </nav>

        {extraContent}
      </div>

      {footer && <div className="pt-3">{footer}</div>}
    </aside>
  );
}
