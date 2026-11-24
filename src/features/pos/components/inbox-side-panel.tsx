"use client";

import { useState } from "react";
import { Inbox, X, CornerDownLeft } from "lucide-react";
import type { InboxNotification } from "../types";
import { cn } from "@/lib/utils";

interface InboxSidePanelProps {
  notifications: InboxNotification[];
  isOpen: boolean;
  onClose: () => void;
  onDismiss: (id: string) => void;
  onSelectTableFromInbox: (tableNumber: string) => void;
}

export function InboxSidePanel({
  notifications,
  isOpen,
  onClose,
  onDismiss,
  onSelectTableFromInbox,
}: InboxSidePanelProps) {
  const [activeTab, setActiveTab] = useState<"semua" | "panggilan" | "pesanan" | "billing">(
    "semua",
  );

  if (!isOpen) return null;

  const TABS = [
    { id: "semua", label: "Semua" },
    { id: "panggilan", label: "Panggilan" },
    { id: "pesanan", label: "Pesanan" },
    { id: "billing", label: "Billing" },
  ] as const;

  const filteredNotifications = notifications.filter((notif) => {
    if (activeTab === "semua") return true;
    if (activeTab === "panggilan") {
      return notif.type === "panggilan" || notif.type === "call";
    }
    if (activeTab === "pesanan") {
      return notif.type === "pesanan" || notif.type === "ready";
    }
    if (activeTab === "billing") {
      return notif.type === "billing" || notif.type === "bill";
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
          titleColor: "text-[#2563EB]",
        };
      case "panggilan":
      case "call":
        return {
          cardBorder: "border-urgent-solid",
          tablePill: "bg-[#FFE4E6] border-urgent-solid text-[#BE123C]",
          titleColor: "text-[#DC2626]",
        };
      case "pesanan":
      case "ready":
        return {
          cardBorder: "border-specular-neutral",
          tablePill:
            "bg-[#FEF3C7] border-specular-status [--specular-color:#F59E0B] text-[#92400E]",
          titleColor: "text-[#D97706]",
        };
      case "billing":
      case "bill":
        return {
          cardBorder: "border-specular-status [--specular-color:#8B5CF6]",
          tablePill:
            "bg-[#EDE9FE] border-specular-status [--specular-color:#8B5CF6] text-[#6D28D9]",
          titleColor: "text-[#7C3AED]",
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
    <aside className="relative flex h-full w-full shrink-0 flex-col border-l border-[#E4E4E7] bg-white select-none sm:w-[400px]">
      {/* Top Header Row */}
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <div className="flex items-center gap-2.5">
          <Inbox className="size-6 text-[#09090B]" />
          <h2 className="text-[20px] font-semibold tracking-tight text-[#09090B]">Inbox</h2>
        </div>

        {/* Circular Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="border-specular-neutral flex size-8 items-center justify-center rounded-full text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B]"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Filter Tabs Row */}
      <div className="flex items-center gap-2 px-5 pb-3">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-medium transition-all",
                isActive
                  ? "border-specular-primary bg-[#09090B] font-semibold text-white shadow-xs"
                  : "border-specular-neutral bg-white text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#09090B]",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Notifications List */}
      <div className="flex-1 space-y-3 overflow-y-auto px-5 pb-6">
        {filteredNotifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center text-xs text-[#71717A]">
            <Inbox className="mb-2 size-8 text-[#A1A1AA] opacity-40" />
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
                  "flex flex-col gap-2 rounded-[16px] bg-white p-3.5 shadow-2xs transition-all",
                  styles.cardBorder,
                )}
              >
                {/* Card Header Row: Table Pill + Title + Timestamp */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {/* Table Pill */}
                    <span
                      className={cn(
                        "rounded-[6px] px-2 py-0.5 text-[11px] leading-none font-semibold",
                        styles.tablePill,
                      )}
                    >
                      {notif.tableNumber}
                    </span>

                    {/* Title */}
                    <div className="flex items-center gap-1.5">
                      {isCall && <span className="size-2 rounded-full bg-[#DC2626]" />}
                      <span
                        className={cn("text-[13px] leading-none font-semibold", styles.titleColor)}
                      >
                        {notif.title}
                      </span>
                      {isCall && <span className="border-urgent-solid h-2 w-4 rounded-full" />}
                    </div>
                  </div>

                  {/* Timestamp */}
                  <span className="text-[11px] font-medium text-[#94A3B8]">{notif.timeAgo}</span>
                </div>

                {/* Description Text */}
                <p className="text-[12.5px] leading-snug font-normal text-[#1E293B]">
                  {notif.description}
                </p>

                {/* Action Buttons Row */}
                <div className="flex items-center gap-2 pt-0.5">
                  {/* Primary Action Button (Obsidian Gradient) */}
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTableFromInbox(notif.tableNumber);
                      onDismiss(notif.id);
                    }}
                    style={{
                      background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
                    }}
                    className="border-specular-primary flex h-7.5 cursor-pointer items-center gap-1.5 rounded-[8px] px-3.5 text-xs font-medium text-white shadow-xs transition-opacity hover:opacity-95"
                  >
                    <span>
                      {notif.primaryActionLabel || (isCall ? "Selesaikan ↵" : "Buka Meja ↵")}
                    </span>
                    <CornerDownLeft className="size-3" />
                  </button>

                  {/* Secondary Action Button (White) */}
                  {notif.secondaryActionLabel && (
                    <button
                      type="button"
                      onClick={() => onSelectTableFromInbox(notif.tableNumber)}
                      className="border-specular-neutral flex h-7.5 items-center rounded-[8px] bg-white px-3 text-xs font-medium text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#09090B]"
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
