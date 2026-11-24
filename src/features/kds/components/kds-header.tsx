"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useKds } from "../kds-context";

interface KdsHeaderProps {
  currentTab: "order-baru" | "preparing" | "ready";
}

export function KdsHeader({ currentTab }: KdsHeaderProps) {
  const pathname = usePathname();
  const { isSidebarOpen, toggleSidebar } = useKds();
  const [timeStr, setTimeStr] = useState("15:37");

  useEffect(() => {
    function updateTime() {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");
      setTimeStr(`${hours}:${minutes}`);
    }
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const routeLabel =
    currentTab === "order-baru"
      ? "/ Order Baru"
      : currentTab === "preparing"
        ? "/ Preparing"
        : "/ Ready";

  return (
    <header className="flex h-[72px] shrink-0 items-center justify-between border-b border-[#E4E4E7] bg-white px-6 select-none dark:border-zinc-800 dark:bg-zinc-900">
      {/* Title Leading: Sidebar Toggle Button + Breadcrumb */}
      <div className="flex items-center gap-3">
        {/* App Mark (JaMeja Logo Button / Sidebar Toggle) */}
        <button
          type="button"
          onClick={toggleSidebar}
          title={isSidebarOpen ? "Tutup Sidebar Navigasi (⌘B)" : "Buka Sidebar Navigasi (⌘B)"}
          className="border-specular-primary flex size-[32px] shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-white transition hover:opacity-90 active:scale-95"
          style={{
            background: "linear-gradient(180deg, #27272A 0%, #09090B 100%)",
            boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.18)",
          }}
        >
          {/* Custom Mini Table Grid icon */}
          <div className="grid grid-cols-2 gap-0.5">
            <span className="size-1 rounded-xs bg-white" />
            <span className="size-1 rounded-xs bg-white/70" />
            <span className="size-1 rounded-xs bg-white/70" />
            <span className="size-1 rounded-xs bg-white" />
          </div>
        </button>

        {/* Breadcrumb Links */}
        <div className="flex items-center gap-1.5 text-[14px]">
          <span className="font-medium text-[#71717A] dark:text-zinc-400">Kitchen / Bar</span>
          <span className="font-semibold text-[#09090B] dark:text-zinc-100">{routeLabel}</span>
        </div>

        {/* View Switcher Quick Links */}
        <nav className="ml-4 hidden items-center gap-1 sm:flex">
          <Link
            href="/kitchen"
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
              pathname === "/kitchen"
                ? "bg-[#18181B] text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "text-[#71717A] hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            }`}
          >
            Order Baru
          </Link>
          <Link
            href="/kitchen/preparing"
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
              pathname === "/kitchen/preparing"
                ? "bg-[#18181B] text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "text-[#71717A] hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            }`}
          >
            Preparing
          </Link>
          <Link
            href="/kitchen/ready"
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
              pathname === "/kitchen/ready"
                ? "bg-[#18181B] text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "text-[#71717A] hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            }`}
          >
            Siap Diantar
          </Link>
        </nav>
      </div>

      {/* Title Trailing: Digital Clock (24px, Semi Bold, 15:37) */}
      <div className="text-[24px] font-semibold tracking-tight text-[#09090B] dark:text-zinc-100">
        {timeStr}
      </div>
    </header>
  );
}
