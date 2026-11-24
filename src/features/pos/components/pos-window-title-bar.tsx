"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

interface PosWindowTitleBarProps {
  title: string;
  isSidebarOpen: boolean;
  onOpenSidebar: () => void;
  avatarUrl?: string;
  avatarAlt?: string;
  className?: string;
}

export function PosWindowTitleBar({
  title,
  isSidebarOpen,
  onOpenSidebar,
  avatarUrl = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
  avatarAlt = "Staff Avatar",
  className,
}: PosWindowTitleBarProps) {
  return (
    <header
      data-testid="pos-window-title-bar"
      className={cn(
        "flex h-[52px] shrink-0 items-center justify-between border-b border-[#F1F5F9] px-5 select-none dark:border-zinc-800",
        className,
      )}
    >
      <div className="flex items-center">
        <div
          aria-hidden={isSidebarOpen}
          className={cn(
            "flex items-center overflow-hidden motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]",
            isSidebarOpen
              ? "pointer-events-none mr-0 max-w-0 opacity-0"
              : "mr-3 max-w-[48px] opacity-100",
          )}
        >
          <button
            type="button"
            tabIndex={isSidebarOpen ? -1 : 0}
            onClick={onOpenSidebar}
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
          <div className="ml-3 h-3.5 w-px shrink-0 bg-[#E4E4E7] dark:bg-zinc-800" />
        </div>

        <span className="text-[length:var(--fs-pos-md)] font-normal text-[#71717A] dark:text-zinc-400">
          {title}
        </span>
      </div>

      <div className="border-specular-neutral relative size-[26px] shrink-0 overflow-hidden rounded-full shadow-2xs">
        <Image
          src={avatarUrl}
          alt={avatarAlt}
          fill
          unoptimized={avatarUrl.startsWith("http")}
          className="object-cover"
        />
      </div>
    </header>
  );
}
