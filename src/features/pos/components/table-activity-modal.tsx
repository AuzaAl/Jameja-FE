"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { User, CheckCircle2, Bell, Receipt, Coffee } from "lucide-react";
import type { FloorTable } from "../types";

interface TableActivityModalProps {
  table: FloorTable | null;
  isOpen: boolean;
  onClose: () => void;
}

export function TableActivityModal({ table, isOpen, onClose }: TableActivityModalProps) {
  if (!table) return null;

  const activities = table.activities ?? [
    {
      id: "fallback-1",
      timestamp: table.openedAt ?? "12:00",
      type: "OPEN",
      title: "Sesi Meja Aktif",
      description: `Meja dibuka untuk ${table.guestCount ?? 2} tamu.`,
      actor: table.serverName ?? "Staff",
    },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="border-specular-neutral max-w-md rounded-[16px] bg-white sm:max-w-lg dark:bg-card">
        <DialogHeader>
          <div className="flex items-center justify-between pr-4">
            <div>
              <div className="flex items-center gap-2">
                <DialogTitle className="text-base font-semibold text-[#09090B] dark:text-zinc-100">
                  Riwayat Aktivitas {table.number}
                </DialogTitle>
                <Badge variant="outline" className="text-[11px] font-semibold uppercase">
                  {table.status}
                </Badge>
              </div>
              <DialogDescription className="mt-1 text-xs text-[#64748B]">
                Area {table.zone} · {table.section} · Durasi Sesi: {table.durationMinutes ?? 0}{" "}
                menit
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Timeline Content */}
        <div className="my-3 max-h-80 space-y-4 overflow-y-auto px-1 py-2">
          {activities.map((act, idx) => (
            <div key={act.id} className="relative flex items-start gap-3.5 pl-1">
              {/* Vertical connector line */}
              {idx !== activities.length - 1 && (
                <span className="absolute top-6 left-3.5 h-full w-px bg-border" />
              )}

              {/* Icon badge */}
              <div className="border-specular-neutral flex size-7 shrink-0 items-center justify-center rounded-full bg-muted/60 text-foreground">
                {act.type === "OPEN" && (
                  <User className="size-3.5 text-blue-600 dark:text-blue-400" />
                )}
                {act.type === "ORDER" && (
                  <Coffee className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                )}
                {act.type === "STATUS" && (
                  <CheckCircle2 className="size-3.5 text-purple-600 dark:text-purple-400" />
                )}
                {act.type === "CALL" && (
                  <Bell className="size-3.5 text-amber-600 dark:text-amber-400" />
                )}
                {act.type === "BILL" && (
                  <Receipt className="size-3.5 text-rose-600 dark:text-rose-400" />
                )}
                {act.type === "PAYMENT" && (
                  <CheckCircle2 className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                )}
              </div>

              {/* Text content */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-semibold text-foreground">{act.title}</h4>
                  <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                    {act.timestamp}
                  </span>
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  {act.description}
                </p>
                <span className="mt-1 inline-block text-[11px] font-medium text-[#065F46] dark:text-emerald-400">
                  Oleh: {act.actor}
                </span>
              </div>
            </div>
          ))}
        </div>

        <DialogFooter className="flex justify-end gap-2 border-t border-border/60 pt-3">
          <Button type="button" size="sm" onClick={onClose} className="h-8 text-xs font-semibold">
            Tutup
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
