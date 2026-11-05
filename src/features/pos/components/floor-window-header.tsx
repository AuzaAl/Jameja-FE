"use client";

import { PanelLeftClose, PanelLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BellIcon } from "@/components/icons/animated";
import type { FloorZone } from "../types";

interface FloorWindowHeaderProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  activeFloor: FloorZone;
  occupiedCount: number;
  totalCount: number;
  unreadInboxCount: number;
  onOpenInbox: () => void;
  isInboxOpen: boolean;
}

export function FloorWindowHeader({
  isSidebarOpen,
  onToggleSidebar,
  activeFloor,
  occupiedCount,
  totalCount,
  unreadInboxCount,
  onOpenInbox,
  isInboxOpen,
}: FloorWindowHeaderProps) {
  return (
    <div className="flex h-13 w-full items-center justify-between border-b border-border/80 bg-white px-4 sm:px-5 dark:bg-card">
      {/* Left: Sidebar Maximize Toggle + Breadcrumb */}
      <div className="flex items-center gap-3">
        <Button
          type="button"
          size="sm"
          onClick={onToggleSidebar}
          className="flex h-7 w-7 items-center justify-center rounded-md bg-[#075A14] p-0 text-white shadow-xs transition hover:bg-[#075A14]/90"
          title={isSidebarOpen ? "Tutup Sidebar Navigasi" : "Buka Sidebar Navigasi"}
          aria-label="Toggle Navigation Sidebar"
        >
          {isSidebarOpen ? (
            <PanelLeftClose className="size-3.5" />
          ) : (
            <PanelLeft className="size-3.5" />
          )}
        </Button>

        {/* Vertical Divider */}
        <div className="h-3.5 w-px bg-[#E6EEE6] dark:bg-border" />

        {/* Order Context / Breadcrumb */}
        <span className="text-[13px] font-medium text-[#5F7261] dark:text-muted-foreground">
          Tables · {activeFloor}
        </span>
      </div>

      {/* Right: Counter + Action Buttons */}
      <div className="flex items-center gap-3">
        <span className="text-xs font-normal text-[#71717A] dark:text-muted-foreground">
          <strong className="font-semibold text-foreground">{occupiedCount}</strong> of {totalCount}{" "}
          occupied
        </span>

        {/* Divider */}
        <div className="h-3.5 w-px bg-border/60" />

        {/* Inbox Button */}
        <Button
          type="button"
          variant={isInboxOpen ? "default" : "outline"}
          size="sm"
          onClick={onOpenInbox}
          className={`relative h-7 gap-1.5 px-2.5 text-xs font-medium transition ${
            isInboxOpen ? "bg-[#075A14] text-white hover:bg-[#075A14]/90" : ""
          }`}
        >
          <BellIcon size={12} className="inline-flex" />
          <span>Inbox</span>
          {unreadInboxCount > 0 && (
            <Badge
              variant="destructive"
              className="ml-1 h-4 min-w-4 px-1 text-[10px] leading-none font-bold"
            >
              {unreadInboxCount}
            </Badge>
          )}
        </Button>
      </div>
    </div>
  );
}
