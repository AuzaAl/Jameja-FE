"use client";

import { useState } from "react";
import { LayoutGroup, motion } from "motion/react";
import { Inbox, X, CornerDownLeft } from "lucide-react";
import type { InboxNotification } from "../types";
import { cn } from "@/lib/utils";

interface InboxSidePanelProps {
  notifications: InboxNotification[];
  onClose: () => void;
  onDismiss: (id: string) => void;
  onSelectTableFromInbox: (tableNumber: string) => void;
}

export function InboxSidePanel({
  notifications,
  onClose,
  onDismiss,
  onSelectTableFromInbox,
}: InboxSidePanelProps) {
  const [activeTab, setActiveTab] = useState<"semua" | "panggilan" | "billing" | "peringatan">(
    "semua",
  );

  const TABS = [
    { id: "semua", label: "Semua" },
    { id: "panggilan", label: "Panggilan" },
    { id: "billing", label: "Billing" },
    { id: "peringatan", label: "Peringatan" },
  ] as const;

  const filteredNotifications = notifications.filter((notif) => {
    if (activeTab === "semua") return true;
    if (activeTab === "panggilan") {
      return notif.type === "panggilan" || notif.type === "call";
    }
    if (activeTab === "billing") {
      return notif.type === "billing" || notif.type === "bill";
    }
    if (activeTab === "peringatan") {
      return notif.type === "alert";
    }
    return true;
  });

  function getCardStyles(type: InboxNotification["type"]) {
    switch (type) {
      case "buka":
        return {
          cardBorder: "border-specular-status [--specular-color:#93C5FD]",
          tablePill:
            "bg-[#DBEAFE] border-specular-status [--specular-color:#3B82F6] text-[#1D4ED8]",
          titleColor: "text-[#1E40AF]",
        };
      case "panggilan":
      case "call":
        return {
          cardBorder: "border-urgent-solid",
          tablePill: "bg-[#FFE4E6] border-urgent-solid text-[#9F1239]",
          titleColor: "text-[#9F1239]",
        };
      case "pesanan":
      case "ready":
        return {
          cardBorder: "border-specular-neutral",
          tablePill:
            "bg-[#FEF3C7] border-specular-status [--specular-color:#F59E0B] text-[#92400E]",
          titleColor: "text-[#92400E]",
        };
      case "billing":
      case "bill":
        return {
          cardBorder: "border-specular-status [--specular-color:#8B5CF6]",
          tablePill:
            "bg-[#EDE9FE] border-specular-status [--specular-color:#8B5CF6] text-[#5B21B6]",
          titleColor: "text-[#5B21B6]",
        };
      case "alert":
        return {
          cardBorder: "border-[#E4E4E7]",
          tablePill: "bg-[#F4F4F5] text-[#09090B]",
          titleColor: "text-[#09090B]",
        };
      default:
        return {
          cardBorder: "border-specular-neutral",
          tablePill:
            "bg-[#F1F5F9] border-specular-status [--specular-color:#94A3B8] text-[#0F172A]",
          titleColor: "text-[#0F172A]",
        };
    }
  }

  return (
    <aside className="relative mt-1 flex h-[calc(100%-4px)] w-[380px] shrink-0 flex-col overflow-hidden rounded-tl-[16px] border-t border-l border-[#E4E4E7] bg-white select-none lg:w-[400px] dark:border-zinc-800 dark:bg-card">
      {/* Top Header Row */}
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <div className="flex items-center gap-2.5">
          <Inbox className="size-5 text-[#09090B] dark:text-zinc-100" />
          <h2 className="text-[22px] leading-tight font-bold tracking-tight text-[#09090B] dark:text-zinc-100">
            Inbox
          </h2>
          {notifications.length > 0 && (
            <span className="rounded-full bg-[#F4F4F6] px-2 py-0.5 text-[11px] font-semibold text-[#18181B] tabular-nums">
              {notifications.length}
            </span>
          )}
        </div>

        {/* Circular Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup panel Inbox"
          title="Tutup Inbox"
          className="border-specular-neutral flex size-8 cursor-pointer items-center justify-center rounded-full text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B]"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Filter Tabs Row (Smooth morphing active pill with guaranteed contrast) */}
      <LayoutGroup id="pos-inbox-tabs">
        <div
          role="tablist"
          aria-label="Filter Inbox"
          className="flex items-center gap-1.5 overflow-x-auto px-5 pb-3"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "relative isolate shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-xs whitespace-nowrap transition-colors",
                  isActive
                    ? "font-semibold"
                    : "border border-[#E4E4E7] bg-white font-medium hover:bg-[#F4F4F5] dark:border-zinc-800 dark:bg-card dark:hover:bg-zinc-800",
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="pos-inbox-tab-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="pointer-events-none absolute inset-0 z-0 rounded-full bg-[#09090B] shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_1px_3px_rgba(9,9,11,0.18)]"
                  />
                )}
                <span
                  className={cn(
                    "relative z-10 transition-colors duration-150",
                    isActive
                      ? "text-white"
                      : "text-[#4D4D57] hover:text-[#09090B] dark:text-zinc-300",
                  )}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      {/* Notifications List */}
      <div className="flex-1 space-y-3 overflow-y-auto px-5 pb-6">
        {filteredNotifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center text-xs text-[#71717A]">
            <Inbox className="mb-2 size-8 text-[#A1A1AA] opacity-50" />
            <p>Tidak ada notifikasi pada kategori ini.</p>
          </div>
        ) : (
          filteredNotifications.map((notif) => {
            const styles = getCardStyles(notif.type);
            const isCall = notif.type === "panggilan" || notif.type === "call";

            return (
              <div
                key={notif.id}
                className={cn(
                  "flex flex-col gap-2 rounded-[16px] bg-white p-3.5 shadow-2xs transition-colors dark:bg-zinc-900/80",
                  styles.cardBorder,
                )}
              >
                {/* Card Header Row: Table Pill + Title + Timestamp */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "rounded-[6px] px-2 py-0.5 text-[11px] leading-none font-semibold",
                        styles.tablePill,
                      )}
                    >
                      {notif.tableNumber}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {isCall && <span className="size-2 rounded-full bg-[#F43F5E]" />}
                      <span className={cn("text-sm leading-none font-semibold", styles.titleColor)}>
                        {notif.title}
                      </span>
                    </div>
                  </div>

                  <span className="text-[11px] font-medium text-[#71717A] tabular-nums">
                    {notif.timeAgo}
                  </span>
                </div>

                {/* Description Text */}
                <p className="text-xs leading-relaxed font-normal text-[#1E293B] dark:text-zinc-300">
                  {notif.description}
                </p>

                {/* Action Buttons Row */}
                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (notif.alertRule === "table.paid_overdue" && notif.tableId) {
                        onDismiss(notif.id);
                        return;
                      }
                      onSelectTableFromInbox(notif.tableNumber);
                      if (notif.serviceRequestId) {
                        onDismiss(notif.id);
                      }
                    }}
                    style={{
                      background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
                    }}
                    className="border-specular-primary flex h-7.5 cursor-pointer items-center gap-1.5 rounded-[8px] px-3.5 text-xs font-medium whitespace-nowrap text-white shadow-xs transition-opacity hover:opacity-95"
                  >
                    <span>
                      {(notif.primaryActionLabel || (isCall ? "Selesaikan" : "Buka Meja")).replace(
                        /\s*↵$/,
                        "",
                      )}
                    </span>
                    <CornerDownLeft className="size-3" />
                  </button>

                  {notif.secondaryActionLabel && (
                    <button
                      type="button"
                      onClick={() => onSelectTableFromInbox(notif.tableNumber)}
                      className="border-specular-neutral flex h-7.5 cursor-pointer items-center rounded-[8px] bg-white px-3 text-xs font-medium text-[#4D4D57] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B] dark:bg-card dark:text-zinc-300"
                    >
                      {notif.secondaryActionLabel}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
