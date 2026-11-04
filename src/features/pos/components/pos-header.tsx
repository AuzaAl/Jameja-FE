"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import {
  BellIcon,
  ReceiptIcon,
  ClockIcon,
  CookingPotIcon,
  RefreshCwIcon,
} from "@/components/icons/animated";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Role } from "@/lib/constants";
import { ROLE_LABEL } from "@/lib/constants";

interface PosHeaderProps {
  currentRole: Role;
  onRoleSwitch: (newRole: Role) => void;
  activeCallsCount: number;
  billRequestsCount: number;
  readyOrdersCount: number;
  onResetData: () => void;
}

export function PosHeader({
  currentRole,
  onRoleSwitch,
  activeCallsCount,
  billRequestsCount,
  readyOrdersCount,
  onResetData,
}: PosHeaderProps) {
  const [currentTime, setCurrentTime] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const isKasir = currentRole === "kasir";

  return (
    <header className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card/95 px-4 py-3 backdrop-blur sm:px-6">
      {/* Brand & Outlet */}
      <div className="flex items-center gap-3">
        <Image
          src="/images/auth/JamejaLogo.png"
          alt="JaMeja Logo"
          width={36}
          height={36}
          priority
          className="size-9 rounded-md object-contain"
        />
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold tracking-tight text-foreground">JaMeja POS</span>
            <Badge variant="outline" className="text-[11px] font-medium">
              Sudirman Central
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">Floor &amp; Service Terminal</p>
        </div>
      </div>

      {/* Role Switcher & Operational Alerts */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        {/* Role Toggle Pill for testing & role perspective */}
        <div className="flex items-center rounded-lg border border-border bg-muted/60 p-1">
          <button
            type="button"
            onClick={() => onRoleSwitch("kasir")}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
              isKasir
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Kasir
          </button>
          <button
            type="button"
            onClick={() => onRoleSwitch("waiter")}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
              !isKasir
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Waiter
          </button>
        </div>

        {/* Alerts / Inboxes */}
        {billRequestsCount > 0 && (
          <Link href="/pos/minta-bill">
            <Badge
              variant="destructive"
              className="flex cursor-pointer items-center gap-1.5 px-2.5 py-1 text-xs animate-pulse font-medium hover:opacity-90"
            >
              <ReceiptIcon size={14} />
              <span>{billRequestsCount} Minta Bill</span>
            </Badge>
          </Link>
        )}

        {activeCallsCount > 0 && (
          <Link href="/pos/minta-bill">
            <Badge
              className="flex cursor-pointer items-center gap-1.5 border-transparent bg-amber-500 px-2.5 py-1 text-xs text-white font-medium hover:opacity-90"
            >
              <BellIcon size={14} />
              <span>{activeCallsCount} Panggilan</span>
            </Badge>
          </Link>
        )}

        {readyOrdersCount > 0 && (
          <Link href="/pos/minta-bill">
            <Badge
              className="flex cursor-pointer items-center gap-1.5 border-transparent bg-emerald-600 px-2.5 py-1 text-xs text-white font-medium hover:opacity-90"
            >
              <CookingPotIcon size={14} />
              <span>{readyOrdersCount} Siap Saji</span>
            </Badge>
          </Link>
        )}

        {/* Live Clock & Shift Badge */}
        <div className="hidden items-center gap-2 border-l border-border pl-3 text-xs text-muted-foreground lg:flex">
          <ClockIcon size={14} className="text-muted-foreground" />
          <span className="font-mono">{currentTime || "12:00:00"}</span>
          <span className="h-3 w-px bg-border" />
          <span className="font-medium text-foreground">Shift Siang</span>
        </div>

        {/* Quick Reset State */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onResetData}
          title="Reset simulasi data meja"
          className="size-8 text-muted-foreground hover:text-foreground"
        >
          <RefreshCwIcon size={16} />
        </Button>
      </div>
    </header>
  );
}
