"use client";

import Image from "next/image";
import Link from "next/link";
import { X, Plus, Minus, Trash2, Split, History, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreditCardIcon, ReceiptIcon } from "@/components/icons/animated";
import type { FloorTable } from "../types";

interface TableDetailPanelProps {
  table: FloorTable | null;
  onClose: () => void;
  onOpenAddItem: (tableId: string) => void;
  onOpenActivityModal: (table: FloorTable) => void;
  onUpdateQty: (tableId: string, orderItemId: string, delta: number) => void;
  onRemoveItem: (tableId: string, orderItemId: string) => void;
  onPrintBill: (tableId: string) => void;
}

export function TableDetailPanel({
  table,
  onClose,
  onOpenAddItem,
  onOpenActivityModal,
  onUpdateQty,
  onRemoveItem,
  onPrintBill,
}: TableDetailPanelProps) {
  if (!table) return null;

  const totalItems = table.orders.reduce((acc, o) => acc + o.qty, 0);
  const pb1 = Math.round(table.subtotal * 0.1);
  const service = Math.round(table.subtotal * 0.05);
  const grandTotal = table.subtotal + pb1 + service;

  return (
    <aside className="relative flex w-full flex-col border-l border-border bg-white shadow-xl sm:w-[400px] dark:bg-card">
      {/* Panel Header */}
      <div className="flex h-13 items-center justify-between border-b border-border/80 px-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-foreground">Meja {table.number}</h2>
            <Badge
              variant="outline"
              className="h-4.5 px-1.5 text-[10px] font-semibold tracking-wider uppercase"
            >
              {table.zone}
            </Badge>
          </div>
          <p className="text-[11px] text-muted-foreground">
            {table.guestCount ?? 2} Tamu · Server: {table.serverName ?? "Staff"}
          </p>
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

      {/* Items Section Header */}
      <div className="flex items-center justify-between border-b border-border/60 bg-muted/20 px-4 py-2.5">
        <span className="text-xs font-semibold text-muted-foreground">
          {totalItems} item pesanan
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onOpenAddItem(table.id)}
          className="h-7 gap-1 rounded-lg px-2.5 text-xs font-semibold text-[#075A14] hover:bg-[#075A14]/10 dark:text-emerald-400"
        >
          <Plus className="size-3.5" />
          <span>Add item</span>
        </Button>
      </div>

      {/* Order Items List */}
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {table.orders.length === 0 ? (
          <div className="flex min-h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-border py-8 text-center text-xs text-muted-foreground">
            <ReceiptIcon size={24} className="mb-2 text-muted-foreground/60" />
            <span>Belum ada item pesanan aktif.</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenAddItem(table.id)}
              className="mt-3 h-7 text-xs"
            >
              + Buka Menu &amp; Tambah Item
            </Button>
          </div>
        ) : (
          table.orders.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-3 rounded-xl border border-border/60 bg-white p-2.5 shadow-2xs transition hover:border-border dark:bg-card/70"
            >
              {/* Thumbnail (74x74 rounded 12px) */}
              <div className="relative size-18 shrink-0 overflow-hidden rounded-xl border border-black/5 bg-muted">
                {item.thumbnail ? (
                  <Image
                    src={item.thumbnail}
                    alt={item.name}
                    fill
                    unoptimized
                    className="object-cover"
                    sizes="74px"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center text-xs text-muted-foreground">
                    Menu
                  </div>
                )}
              </div>

              {/* Info & Modifiers */}
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-1">
                  <h4 className="truncate text-xs font-bold text-foreground">{item.name}</h4>
                  <span className="text-xs font-bold text-foreground">
                    Rp {(item.price * item.qty).toLocaleString("id-ID")}
                  </span>
                </div>

                {/* Modifiers & Notes */}
                {item.modifiers && item.modifiers.length > 0 && (
                  <div className="mt-0.5 space-y-0.5 text-[10px] text-muted-foreground">
                    {item.modifiers.map((mod, idx) => (
                      <p key={idx}>+ {mod.name}</p>
                    ))}
                  </div>
                )}
                {item.notes && (
                  <p className="mt-0.5 text-[10px] text-amber-700 italic dark:text-amber-300">
                    Catatan: {item.notes}
                  </p>
                )}

                {/* Quantity Controls */}
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center rounded-lg border border-border bg-muted/40 p-0.5">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(table.id, item.id, -1)}
                      className="flex size-5 items-center justify-center rounded text-muted-foreground hover:bg-white hover:text-foreground dark:hover:bg-card"
                    >
                      <Minus className="size-3" />
                    </button>
                    <span className="min-w-6 text-center text-xs font-bold">{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(table.id, item.id, 1)}
                      className="flex size-5 items-center justify-center rounded text-muted-foreground hover:bg-white hover:text-foreground dark:hover:bg-card"
                    >
                      <Plus className="size-3" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(table.id, item.id)}
                    className="p-1 text-muted-foreground/60 transition hover:text-rose-600"
                    title="Hapus Item"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Bill Calculation & Summary */}
      <div className="border-t border-border/80 bg-white p-4 dark:bg-card">
        <div className="space-y-1.5 text-xs">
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
          <div className="flex items-baseline justify-between border-t border-border pt-2">
            <div>
              <span className="text-sm font-bold text-foreground">Total Tagihan</span>
              <span className="ml-1.5 text-[10px] font-normal text-muted-foreground">
                (incl. tax)
              </span>
            </div>
            <span className="text-base font-bold text-foreground">
              Rp {grandTotal.toLocaleString("id-ID")}
            </span>
          </div>
        </div>

        {/* Secondary Actions (Move, Split, Activity, Print) */}
        <div className="mt-3.5 grid grid-cols-3 gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onPrintBill(table.id)}
            className="h-8 gap-1 px-1 text-[11px] font-medium"
            title="Cetak Salinan Bill"
          >
            <Printer className="size-3" /> Cetak Bill
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenActivityModal(table)}
            className="h-8 gap-1 px-1 text-[11px] font-medium"
            title="Lihat Kronologi Aktivitas Meja"
          >
            <History className="size-3" /> Timeline
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            asChild
            className="h-8 gap-1 px-1 text-[11px] font-medium"
          >
            <Link href={`/pos/bayar?meja=${table.id}`}>
              <Split className="size-3" /> Pisah Bill
            </Link>
          </Button>
        </div>

        {/* Primary CTA (Charge Button from FigCraft) */}
        <Button
          asChild
          size="lg"
          className="mt-3.5 h-12 w-full gap-2 rounded-xl bg-gradient-to-r from-zinc-900 to-zinc-800 text-sm font-bold text-white shadow-md hover:from-black hover:to-zinc-900 dark:from-emerald-700 dark:to-emerald-800"
        >
          <Link href={`/pos/bayar?meja=${table.id}`}>
            <CreditCardIcon size={16} className="text-white" />
            <span>Charge Rp {grandTotal.toLocaleString("id-ID")}</span>
          </Link>
        </Button>
      </div>
    </aside>
  );
}
