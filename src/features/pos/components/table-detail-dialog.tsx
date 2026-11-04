"use client";

import { CheckCircle2, Plus, BellOff } from "lucide-react";
import { CookingPotIcon, ReceiptIcon } from "@/components/icons/animated";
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
import { Separator } from "@/components/ui/separator";
import { TableStatusBadge, OrderStatusBadge } from "@/components/status-badge";
import type { FloorTable } from "../types";

interface TableDetailDialogProps {
  table: FloorTable | null;
  isOpen: boolean;
  isKasir: boolean;
  onClose: () => void;
  onPay: (tableId: string) => void;
  onMarkServed: (tableId: string) => void;
  onDismissCall: (tableId: string) => void;
  onAddItem: (tableId: string) => void;
}

export function TableDetailDialog({
  table,
  isOpen,
  isKasir,
  onClose,
  onPay,
  onMarkServed,
  onDismissCall,
  onAddItem,
}: TableDetailDialogProps) {
  if (!table) return null;

  const pb1 = Math.round(table.subtotal * 0.1);
  const service = Math.round(table.subtotal * 0.05);
  const total = table.subtotal + pb1 + service;
  const hasReadyItems = table.orders.some((o) => o.status === "READY");

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg sm:max-w-xl">
        <DialogHeader>
          <div className="flex items-start justify-between gap-3 pr-4">
            <div>
              <div className="flex items-center gap-2">
                <DialogTitle className="text-xl font-bold">Meja {table.number}</DialogTitle>
                <TableStatusBadge status={table.status} />
              </div>
              <DialogDescription className="mt-1 text-xs">
                Area {table.zone.toUpperCase()} · {table.guestCount ?? 2} Tamu · Durasi sesi{" "}
                {table.durationMinutes ?? 10} menit
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Alerts in dialog */}
        {(table.hasCall || table.hasBillRequest || hasReadyItems) && (
          <div className="flex flex-wrap gap-2 pt-1">
            {table.hasCall && (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                <span>Pelanggan memanggil pelayan</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onDismissCall(table.id)}
                  className="h-6 gap-1 px-2 text-[11px]"
                >
                  <BellOff className="size-3" /> Tangani
                </Button>
              </div>
            )}
            {table.hasBillRequest && (
              <Badge variant="destructive" className="text-xs">
                Pelanggan meminta tagihan di kasir
              </Badge>
            )}
            {hasReadyItems && (
              <Badge className="border-transparent bg-emerald-600 text-xs text-white">
                Ada makanan siap diantar dari dapur
              </Badge>
            )}
          </div>
        )}

        {/* Order items list */}
        <div className="space-y-2 py-2">
          <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
            <span>Rincian Menu ({table.orders.length} item)</span>
            <span>Status</span>
          </div>

          <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
            {table.orders.length === 0 ? (
              <div className="py-6 text-center text-xs text-muted-foreground">
                Belum ada pesanan aktif. Pelanggan sedang memilih menu via QR.
              </div>
            ) : (
              table.orders.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/30 p-2.5 text-xs"
                >
                  <div>
                    <span className="font-semibold text-foreground">
                      {item.qty}x {item.name}
                    </span>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      Rp {(item.price * item.qty).toLocaleString("id-ID")}
                    </p>
                  </div>
                  <OrderStatusBadge status={item.status} />
                </div>
              ))
            )}
          </div>
        </div>

        <Separator />

        {/* Bill summary */}
        {table.subtotal > 0 && (
          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span>Rp {table.subtotal.toLocaleString("id-ID")}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>PB1 Restoran (10%)</span>
              <span>Rp {pb1.toLocaleString("id-ID")}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Service Charge (5%)</span>
              <span>Rp {service.toLocaleString("id-ID")}</span>
            </div>
            <div className="flex justify-between pt-1 text-sm font-bold text-foreground">
              <span>Total Tagihan</span>
              <span>Rp {total.toLocaleString("id-ID")}</span>
            </div>
          </div>
        )}

        <DialogFooter className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between sm:gap-2">
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onAddItem(table.id)}
              className="gap-1 text-xs"
            >
              <Plus className="size-3.5" /> Tambah Item
            </Button>

            {!isKasir && hasReadyItems && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => onMarkServed(table.id)}
                className="gap-1 bg-emerald-100 text-xs text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-950 dark:text-emerald-300"
              >
                <CookingPotIcon size={14} className="inline-flex" /> Tandai Disajikan
              </Button>
            )}
          </div>

          <div className="flex gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={onClose} className="text-xs">
              Tutup
            </Button>

            {isKasir ? (
              <Button
                type="button"
                size="sm"
                onClick={() => onPay(table.id)}
                className="gap-1.5 bg-[#09090B] text-xs font-semibold text-white hover:bg-[#09090B]/90"
              >
                <ReceiptIcon size={14} className="inline-flex" /> Proses Bayar &amp; Tutup Meja
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                variant="default"
                onClick={() => onMarkServed(table.id)}
                className="gap-1.5 text-xs font-semibold"
              >
                <CheckCircle2 className="size-3.5" /> Selesai Antar
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
