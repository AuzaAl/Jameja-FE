"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import type { Route } from "next";
import { ArrowLeft } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

export interface PageHeaderProps {
  /** Page heading */
  title: string;
  /** Optional subtitle or operational context */
  subtitle?: string;
  /** Optional back link href */
  backHref?: Route | string;
  /** Optional back click handler (used when backHref is not provided) */
  onBack?: () => void;
  /** Accessible label for the back button */
  backLabel?: string;
  /** Optional badge or status pill next to the title */
  badge?: ReactNode;
  /** Right-aligned action buttons or controls */
  actions?: ReactNode;
  className?: string;
}

/**
 * Standard top page header with optional back navigation, title/subtitle, and right actions slot.
 */
export function PageHeader({
  title,
  subtitle,
  backHref,
  onBack,
  backLabel = "Kembali",
  badge,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-col gap-3 border-b border-[#E4E4E7] bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 dark:bg-zinc-950",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        {backHref ? (
          <Button variant="outline" size="icon-sm" asChild aria-label={backLabel}>
            <Link href={backHref as Route}>
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
        ) : onBack ? (
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            onClick={onBack}
            aria-label={backLabel}
          >
            <ArrowLeft className="size-4" />
          </Button>
        ) : null}

        <div className="flex min-w-0 flex-col">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-[18px] font-semibold tracking-tight text-[#09090B] sm:text-[20px] dark:text-zinc-100">
              {title}
            </h1>
            {badge}
          </div>
          {subtitle && (
            <p className="mt-0.5 truncate text-[12.5px] text-[#71717A] dark:text-zinc-400">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
