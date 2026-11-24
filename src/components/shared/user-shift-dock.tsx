"use client";

import Image from "next/image";
import { LogOut } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

export interface UserShiftDockProps {
  /** Staff display name */
  name: string;
  /** Shift or role label (e.g. "Kasir · Shift Pagi") */
  roleLabel: string;
  /** Optional initials override; derived from name if omitted */
  initials?: string;
  /** Optional avatar image URL */
  avatarUrl?: string;
  /** Logout / switch account handler */
  onLogout?: () => void;
  logoutLabel?: string;
  className?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "JM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Staff identity & shift dock for the bottom of navigation sidebars.
 */
export function UserShiftDock({
  name,
  roleLabel,
  initials,
  avatarUrl,
  onLogout,
  logoutLabel = "Keluar",
  className,
}: UserShiftDockProps) {
  const displayInitials = initials ?? getInitials(name);

  return (
    <div
      className={cn(
        "border-specular-neutral flex items-center justify-between gap-2.5 rounded-xl bg-white p-2.5 dark:bg-zinc-900",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#09090B] text-xs font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt={name}
              width={32}
              height={32}
              unoptimized
              className="size-full object-cover"
            />
          ) : (
            <span>{displayInitials}</span>
          )}
        </div>
        <div className="flex min-w-0 flex-col leading-tight">
          <span className="truncate text-[12.5px] font-semibold text-[#09090B] dark:text-zinc-100">
            {name}
          </span>
          <span className="truncate text-[11px] text-[#71717A] dark:text-zinc-400">
            {roleLabel}
          </span>
        </div>
      </div>

      {onLogout && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onLogout}
          title={logoutLabel}
          aria-label={logoutLabel}
          className="shrink-0 text-[#71717A] hover:text-[#09090B] dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <LogOut className="size-4" />
        </Button>
      )}
    </div>
  );
}
