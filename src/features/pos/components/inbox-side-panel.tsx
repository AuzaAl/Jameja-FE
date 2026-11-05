"use client";

import { useState } from "react";
import Link from "next/link";
import { X, Check, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BellIcon, ClockIcon } from "@/components/icons/animated";
import type { InboxNotification } from "../types";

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
  const [activeTab, setActiveTab] = useState<string>("all");

  if (!isOpen) return null;

  const filtered = notifications.filter((item) => {
    if (activeTab === "all") return true;
    return item.type === activeTab;
  });

  return (
    <aside className="relative flex w-full flex-col border-l border-border bg-white shadow-xl sm:w-[400px] dark:bg-card">
      {/* Header */}
      <div className="flex h-13 items-center justify-between border-b border-border/80 px-4">
        <div className="flex items-center gap-2">
          <BellIcon size={16} className="text-[#075A14] dark:text-emerald-400" />
          <h2 className="text-sm font-bold text-foreground">Inbox Notifikasi Lantai</h2>
          <Badge variant="outline" className="h-4 px-1 text-[10px] font-bold">
            {notifications.length}
          </Badge>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="size-7 p-0 text-muted-foreground hover:text-foreground"
        >
          <X className="size-4" />
        </Button>
      </div>

      {/* Tabs Filter */}
      <div className="border-b border-border/60 bg-muted/20 px-3 py-2">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid h-7 w-full grid-cols-4 p-0.5">
            <TabsTrigger value="all" className="py-1 text-[11px] font-medium">
              Semua ({notifications.length})
            </TabsTrigger>
            <TabsTrigger value="bill" className="py-1 text-[11px] font-medium">
              Bill ({notifications.filter((n) => n.type === "bill").length})
            </TabsTrigger>
            <TabsTrigger value="call" className="py-1 text-[11px] font-medium">
              Panggil ({notifications.filter((n) => n.type === "call").length})
            </TabsTrigger>
            <TabsTrigger value="ready" className="py-1 text-[11px] font-medium">
              Dapur ({notifications.filter((n) => n.type === "ready").length})
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Notification List */}
      <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-xs text-muted-foreground">
            Tidak ada notifikasi aktif pada kategori ini.
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className={`rounded-xl border p-3 shadow-2xs transition ${
                item.type === "bill"
                  ? "border-rose-200 bg-rose-50/40 dark:border-rose-900/40 dark:bg-rose-950/20"
                  : item.type === "call"
                    ? "border-amber-200 bg-amber-50/40 dark:border-amber-900/40 dark:bg-amber-950/20"
                    : "border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/40 dark:bg-emerald-950/20"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-foreground">Meja {item.tableNumber}</span>
                  <Badge variant="outline" className="h-4 px-1 text-[9px] uppercase">
                    {item.zone}
                  </Badge>
                </div>
                <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <ClockIcon size={10} className="inline-flex" /> {item.timeAgo}
                </span>
              </div>

              <p className="mt-1 text-xs font-semibold text-foreground">{item.title}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                {item.description}
              </p>

              {item.total && (
                <p className="mt-1 font-mono text-xs font-bold text-foreground">
                  Tagihan: Rp {item.total.toLocaleString("id-ID")}
                </p>
              )}

              {/* Action Buttons */}
              <div className="mt-2.5 flex items-center justify-between border-t border-border/40 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onSelectTableFromInbox(item.tableNumber)}
                  className="h-6.5 px-2 text-[11px]"
                >
                  Buka Meja
                </Button>

                <div className="flex items-center gap-1.5">
                  {item.type === "bill" ? (
                    <Button
                      asChild
                      size="sm"
                      className="h-6.5 gap-1 bg-[#09090B] px-2 text-[11px] font-semibold text-white hover:bg-black"
                    >
                      <Link href="/pos/bayar">
                        <span>Bayar</span>
                        <ChevronRight className="size-3" />
                      </Link>
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => onDismiss(item.id)}
                      className="h-6.5 gap-1 bg-emerald-700 px-2 text-[11px] font-semibold text-white hover:bg-emerald-800"
                    >
                      <Check className="size-3" />
                      <span>Selesai</span>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}
