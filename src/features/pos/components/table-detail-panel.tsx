"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { AnimatePresence, motion } from "motion/react";
import {
  Plus,
  Minus,
  X,
  Trash2,
  MoveUpRight,
  Users,
  Printer,
  CreditCard,
  Pause,
  Split,
  Percent,
  Timer,
  UserRound,
  Contact,
  AlertCircle,
  Sparkles,
  Check,
  BellOff,
  Receipt,
  ChevronUp,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { FloorTable } from "../types";

interface TableDetailPanelProps {
  table: FloorTable | null;
  isWaiterRole?: boolean;
  onClose: () => void;
  onOpenAddItem: (tableId: string) => void;
  onOpenActivityModal: (table: FloorTable) => void;
  onUpdateQty: (tableId: string, orderItemId: string, delta: number) => void;
  onRemoveItem: (tableId: string, orderItemId: string) => void;
  onSaveItemNote?: (tableId: string, orderItemId: string, note: string) => void;
  onUpdateGuestInfo?: (tableId: string, payload: { guestName: string; isMember: boolean }) => void;
  onMarkTableClean?: (tableId: string) => void;
  onResolveCall?: (tableId: string) => void;
  onCancelReservation?: (tableId: string) => void;
  onRequestBillFromWaiter?: (table: FloorTable) => void;
  onPrintBill: (tableId: string) => void;
  onOpenHoldModal?: () => void;
  onOpenSplitModal?: () => void;
  onOpenDiscountModal?: () => void;
  onOpenPaymentModal?: () => void;
  onOpenTransferModal?: () => void;
  onOpenMergeModal?: () => void;
  onOpenStartSessionModal?: () => void;
}

export function TableDetailPanel({
  table,
  isWaiterRole = false,
  onClose,
  onOpenAddItem,
  onOpenActivityModal,
  onUpdateQty,
  onRemoveItem,
  onSaveItemNote,
  onUpdateGuestInfo,
  onMarkTableClean,
  onResolveCall,
  onCancelReservation,
  onRequestBillFromWaiter,
  onPrintBill,
  onOpenHoldModal,
  onOpenSplitModal,
  onOpenDiscountModal,
  onOpenPaymentModal,
  onOpenTransferModal,
  onOpenMergeModal,
  onOpenStartSessionModal,
}: TableDetailPanelProps) {
  const [isEditingGuest, setIsEditingGuest] = useState(false);
  const [guestDraftName, setGuestDraftName] = useState("");
  const [guestDraftMember, setGuestDraftMember] = useState(false);
  const [editingNoteItemId, setEditingNoteItemId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [isDetailsCollapsed, setIsDetailsCollapsed] = useState(false);
  const [isQuickActionsCollapsed, setIsQuickActionsCollapsed] = useState(false);

  if (!table) return null;

  const isSessionActive =
    table.status === "OCCUPIED" || table.status === "BILLED" || table.status === "CALLING";
  const hasOrders = table.orders.length > 0;
  const isAvailable = table.status === "AVAILABLE";
  const isDirty = table.status === "DIRTY";
  const isOrderPaid =
    isDirty ||
    (typeof table.remainingAmount === "number" &&
      (table.paidAmount ?? 0) > 0 &&
      table.remainingAmount === 0);
  const isReserved = table.status === "RESERVED";
  const isBlocked = table.status === "BLOCKED";
  const isCalling = table.status === "CALLING";

  const formatMoney = (amount: number) => `Rp ${Math.round(amount).toLocaleString("id-ID")}`;

  const subtotal = table.orders.reduce((sum, item) => sum + item.price * item.qty, 0);
  const effectiveDiscountPct =
    typeof table.discountPercent === "number" ? table.discountPercent : table.isMember ? 10 : 0;
  const discountAmount =
    typeof table.discountAmount === "number"
      ? table.discountAmount
      : Math.round((subtotal * effectiveDiscountPct) / 100);
  const taxableBase = Math.max(0, subtotal - discountAmount);
  const serviceCharge =
    typeof table.serviceChargeAmount === "number" ? table.serviceChargeAmount : 0;
  const tax = typeof table.taxAmount === "number" ? table.taxAmount : 0;
  const totalDue =
    typeof table.totalAmount === "number" && table.totalAmount > 0
      ? table.totalAmount
      : taxableBase + serviceCharge + tax;
  const totalQty = table.orders.reduce((sum, item) => sum + item.qty, 0);

  const hasCooking = table.orders.some((o) => o.status === "COOKING" || o.status === "PREPARING");

  const startGuestEdit = () => {
    setGuestDraftName(table.guestName || "");
    setGuestDraftMember(Boolean(table.isMember));
    setIsEditingGuest((prev) => !prev);
  };

  const commitGuestEdit = () => {
    const cleanName = guestDraftName.trim() || "Walk-in Guest";
    if (onUpdateGuestInfo) {
      onUpdateGuestInfo(table.id, { guestName: cleanName, isMember: guestDraftMember });
    } else {
      toast.success(`Tamu ${table.number} diperbarui: ${cleanName}`);
    }
    setIsEditingGuest(false);
  };

  const commitNoteEdit = (itemId: string) => {
    if (onSaveItemNote) {
      onSaveItemNote(table.id, itemId, noteDraft.trim());
    } else {
      toast.success("Catatan dapur disimpan.");
    }
    setEditingNoteItemId(null);
    setNoteDraft("");
  };

  return (
    <aside className="relative mt-1 flex h-[calc(100%-4px)] w-[380px] shrink-0 flex-col overflow-hidden rounded-tl-[16px] border-t border-l border-[#E4E4E7] bg-white shadow-[0_8px_24px_rgba(9,9,11,0.08)] select-none lg:w-[400px] dark:border-zinc-800 dark:bg-card">
      {/* 1. Table Header */}
      <div className="border-b border-[#E4E4E7] px-5 pt-4 pb-3 dark:border-zinc-800">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold tracking-[-0.015em] text-[#09090B] dark:text-zinc-100">
              Table {table.number}
            </h3>

            {isOrderPaid ? (
              <span className="inline-flex h-[21px] items-center rounded-full bg-[#ECFDF5] px-2 text-[11px] font-semibold text-[#065F46]">
                Lunas · Belum Ditutup
              </span>
            ) : table.status === "OCCUPIED" || table.status === "BILLED" ? (
              <span className="inline-flex h-[21px] items-center rounded-full bg-[#EAEDFB] px-2 text-[11px] font-semibold text-[#1E40AF]">
                {table.status === "BILLED" ? "Billed · Unpaid" : "Unpaid"}
              </span>
            ) : isReserved ? (
              <span className="inline-flex h-[21px] items-center rounded-full bg-[#F3E8FF] px-2 text-[11px] font-semibold text-[#5B21B6]">
                Reserved · {table.statusTag ?? "19:30"}
              </span>
            ) : isCalling ? (
              <span className="inline-flex h-[21px] items-center rounded-full bg-[#FFE4E6] px-2 text-[11px] font-semibold text-[#9F1239]">
                Calling
              </span>
            ) : isBlocked ? (
              <span className="inline-flex h-[21px] items-center rounded-full bg-[#E4E4E7] px-2 text-[11px] font-semibold text-[#18181B]">
                Blocked
              </span>
            ) : (
              <span className="inline-flex h-[21px] items-center rounded-full bg-[#F1F5F9] px-2 text-[11px] font-semibold text-[#1E293B]">
                Available
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsDetailsCollapsed((prev) => !prev)}
              aria-expanded={!isDetailsCollapsed}
              aria-controls="pos-table-meta-panel"
              aria-label={isDetailsCollapsed ? "Tampilkan info meja" : "Minimalkan info meja"}
              title={isDetailsCollapsed ? "Tampilkan info meja" : "Minimalkan info meja"}
              className="flex size-7 cursor-pointer items-center justify-center rounded-[8px] bg-[#F4F4F5] text-[#4D4D57] transition hover:bg-[#E4E4E7] hover:text-[#09090B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:bg-zinc-800 dark:text-zinc-400"
            >
              <ChevronUp
                className={cn(
                  "size-3.5 transition-transform duration-200",
                  isDetailsCollapsed && "rotate-180",
                )}
              />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel detail meja"
              title="Tutup Panel Meja"
              className="flex size-7 cursor-pointer items-center justify-center rounded-[8px] bg-[#F4F4F5] text-[#4D4D57] transition hover:bg-[#E4E4E7] hover:text-[#09090B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:bg-zinc-800 dark:text-zinc-400"
            >
              <X className="size-3.5" />
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {!isDetailsCollapsed && (
            <motion.div
              id="pos-table-meta-panel"
              key="pos-table-meta-panel"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              {/* Dynamic Meta Row (never fakes active session timestamp on empty tables) */}
              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-medium text-[#64748B]">
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Users className="size-3.5" />
                  <span>{table.capacity} seats</span>
                </span>
                {isSessionActive || isReserved ? (
                  <>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Timer className="size-3.5" />
                      <span>
                        {isReserved
                          ? `Reservasi ${table.statusTag ?? "19:30"}`
                          : `Seated ${table.openedAt ?? "Baru saja"}`}
                      </span>
                    </span>
                    {table.serverName && (
                      <span className="inline-flex items-center gap-1.5">
                        <UserRound className="size-3.5" />
                        <span>{table.serverName}</span>
                      </span>
                    )}
                  </>
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    <Timer className="size-3.5" />
                    <span>
                      {table.zone} · {table.section}
                    </span>
                  </span>
                )}
              </div>

              {/* Guest Row + Inline Editor */}
              <div className="border-specular-neutral mt-3 flex h-[34px] items-center justify-between rounded-[9px] bg-white px-2.5 dark:bg-zinc-900">
                <div className="flex min-w-0 items-center gap-1.5">
                  <Contact className="size-3.5 shrink-0 text-[#1E293B] dark:text-zinc-300" />
                  <span className="truncate text-xs font-semibold text-[#0F172A] dark:text-zinc-100">
                    {table.guestName
                      ? table.isMember
                        ? `${table.guestName} · Member`
                        : table.guestName
                      : isSessionActive
                        ? "Walk-in Guest"
                        : "Belum ada tamu"}
                  </span>
                </div>
                {!isBlocked && (
                  <button
                    type="button"
                    onClick={startGuestEdit}
                    className="shrink-0 cursor-pointer text-xs font-medium text-[#2563EB] hover:underline"
                  >
                    {isEditingGuest ? "Tutup" : table.guestName ? "Change" : "Isi Tamu"}
                  </button>
                )}
              </div>

              {isEditingGuest && (
                <div className="border-specular-neutral mt-2 space-y-2 rounded-[10px] bg-[#F8F8FA] p-2.5 dark:bg-zinc-900">
                  <input
                    type="text"
                    value={guestDraftName}
                    onChange={(e) => setGuestDraftName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        commitGuestEdit();
                      } else if (e.key === "Escape") {
                        setIsEditingGuest(false);
                      }
                    }}
                    placeholder="Nama tamu / reservasi..."
                    autoFocus
                    className="border-specular-neutral h-8 w-full rounded-[8px] bg-white px-2.5 text-xs text-[#09090B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/25 dark:bg-card dark:text-zinc-100"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex cursor-pointer items-center gap-1.5 text-xs text-[#4D4D57] dark:text-zinc-300">
                      <input
                        type="checkbox"
                        checked={guestDraftMember}
                        onChange={(e) => setGuestDraftMember(e.target.checked)}
                        className="size-3.5 rounded border-zinc-300 accent-[#09090B]"
                      />
                      <span>Member (10%)</span>
                    </label>
                    <button
                      type="button"
                      onClick={commitGuestEdit}
                      className="cursor-pointer rounded-[6px] bg-[#09090B] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#27272A]"
                    >
                      Simpan
                    </button>
                  </div>
                </div>
              )}

              {/* Contextual Service Status Strip */}
              <div
                className={cn(
                  "mt-2.5 flex min-h-[36px] items-center justify-between gap-2 rounded-[10px] px-2.5 py-1.5",
                  isCalling
                    ? "border-urgent-solid bg-[#FFE4E6]/70"
                    : "bg-[#F1F5F9] dark:bg-zinc-800/70",
                )}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <AlertCircle
                    className={cn(
                      "size-3.5 shrink-0",
                      isCalling ? "text-[#9F1239]" : "text-[#71717A]",
                    )}
                  />
                  <span
                    className={cn(
                      "truncate text-xs font-medium",
                      isCalling ? "text-[#9F1239]" : "text-[#0F172A] dark:text-zinc-200",
                    )}
                  >
                    {isCalling
                      ? "Tamu memanggil pelayan di meja ini"
                      : isOrderPaid
                        ? "Tagihan sudah lunas, siap ditutup"
                        : isReserved
                          ? "Meja dicadangkan untuk tamu reservasi"
                          : isBlocked
                            ? "Meja dinonaktifkan sementara"
                            : hasOrders
                              ? hasCooking
                                ? "Sebagian pesanan sedang diproses"
                                : "All items served · not yet paid"
                              : "Table ready for guest"}
                  </span>
                </div>

                {isCalling && onResolveCall ? (
                  <button
                    type="button"
                    onClick={() => onResolveCall(table.id)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-[6px] bg-[#9F1239] px-2 py-0.5 text-[11px] font-semibold text-white transition hover:opacity-90"
                  >
                    <BellOff className="size-3" />
                    <span>Selesaikan</span>
                  </button>
                ) : (
                  <span className="shrink-0 text-[11px] font-medium text-[#64748B] tabular-nums">
                    {isSessionActive && table.durationMinutes
                      ? `${table.durationMinutes} min`
                      : "—"}
                  </span>
                )}
              </div>

              {/* see status details. link */}
              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => onOpenActivityModal(table)}
                  className="cursor-pointer text-[11px] font-normal text-[#64748B] underline underline-offset-2 transition hover:text-[#09090B]"
                >
                  see status details.
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 2. Items Subheader */}
      <div className="flex h-[42px] shrink-0 items-center justify-between border-b border-[#E4E4E7] px-5 dark:border-zinc-800">
        <span className="text-xs font-semibold text-[#64748B] tabular-nums">
          {table.orders.length} items {totalQty > table.orders.length ? `(${totalQty} pcs)` : ""}
        </span>

        <Button
          type="button"
          variant="outline"
          size="micro"
          disabled={isBlocked || isOrderPaid}
          onClick={() =>
            isAvailable && onOpenStartSessionModal
              ? onOpenStartSessionModal()
              : onOpenAddItem(table.id)
          }
          className="border-specular-neutral h-7 gap-1.5 rounded-[8px] bg-white px-2.5 text-xs font-semibold text-[#09090B] shadow-2xs hover:bg-[#F4F4F5] disabled:cursor-not-allowed disabled:opacity-45 dark:bg-card dark:text-zinc-100"
        >
          <Plus className="size-3.5 text-foreground" />
          <span>Add item</span>
        </Button>
      </div>

      {/* 3. Scrollable Order Items List */}
      <div className={cn("flex-1 space-y-3 overflow-y-auto px-5", !hasOrders ? "py-2" : "py-2.5")}>
        {!hasOrders ? (
          <div className="flex h-full min-h-[154px] flex-col items-center justify-center rounded-xl border border-dashed border-[#E4E4E7] px-4 py-2 text-center dark:border-zinc-800">
            {isDirty ? (
              <Sparkles className="mb-2 size-8 text-[#78716C]" />
            ) : (
              <div
                className={cn(
                  "mb-0.5 flex shrink-0 items-center justify-center overflow-hidden rounded-2xl transition-all duration-200 dark:bg-white/95",
                  isDetailsCollapsed || isQuickActionsCollapsed ? "size-[116px]" : "size-[86px]",
                )}
              >
                <Image
                  src="/images/cat-chef-pointing.png"
                  alt="Maskot JaMeja menunjuk ke status meja kosong"
                  width={256}
                  height={256}
                  priority
                  className="size-full scale-[1.16] object-contain select-none"
                />
              </div>
            )}
            <span className="text-xs leading-tight font-medium text-[#4D4D57] dark:text-zinc-300">
              {isDirty
                ? "Bersihkan meja sebelum menerima tamu baru."
                : isReserved
                  ? `Menunggu kedatangan tamu (${table.guestName ?? "Reservasi"}).`
                  : isBlocked
                    ? "Meja terkunci dari pengaturan operasional."
                    : "Belum ada item pesanan aktif."}
            </span>

            {isAvailable && onOpenStartSessionModal && (
              <Button
                type="button"
                variant="outline"
                size="micro"
                onClick={onOpenStartSessionModal}
                className="border-specular-neutral mt-2 h-[30px] rounded-[8px] px-3 text-xs font-semibold"
              >
                + Buka Sesi Meja Baru
              </Button>
            )}

            {isDirty && onMarkTableClean && (
              <Button
                type="button"
                variant="outline"
                size="micro"
                onClick={() => onMarkTableClean(table.id)}
                className="border-specular-neutral mt-2 h-[30px] gap-1.5 rounded-[8px] px-3 text-xs font-semibold"
              >
                <Check className="size-3.5" />
                Tandai Meja Bersih
              </Button>
            )}

            {isReserved && onOpenStartSessionModal && (
              <div className="mt-2 flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="micro"
                  onClick={onOpenStartSessionModal}
                  className="border-specular-neutral h-[30px] rounded-[8px] px-3 text-xs font-semibold"
                >
                  Check-in Tamu
                </Button>
                {onCancelReservation && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="micro"
                    onClick={() => onCancelReservation(table.id)}
                    className="h-[30px] rounded-[8px] px-2.5 text-xs font-medium text-[#64748B]"
                  >
                    Batalkan
                  </Button>
                )}
              </div>
            )}
          </div>
        ) : (
          table.orders.map((item) => {
            const modifierText =
              item.modifiers && item.modifiers.length > 0
                ? item.modifiers.map((m) => m.name).join(" · ")
                : null;
            const isCooking = item.status === "COOKING" || item.status === "PREPARING";
            const isEditingThisNote = editingNoteItemId === item.id;

            return (
              <div
                key={item.id}
                className="flex flex-col gap-2 rounded-xl p-1 transition-colors hover:bg-[#FAFAFA]/90 dark:hover:bg-zinc-900/40"
              >
                <div className="flex items-start gap-3">
                  <div className="border-specular-neutral relative size-[64px] shrink-0 overflow-hidden rounded-[12px] bg-muted">
                    {item.thumbnail ? (
                      <Image
                        src={item.thumbnail}
                        alt={item.name}
                        fill
                        unoptimized
                        className="object-cover"
                        sizes="64px"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center text-xs text-muted-foreground">
                        Menu
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 py-0.5">
                    <h4 className="truncate text-sm leading-snug font-semibold text-[#09090B] dark:text-zinc-100">
                      {item.name}
                    </h4>
                    <p className="mt-0.5 text-sm font-semibold text-[#09090B] tabular-nums dark:text-zinc-100">
                      {formatMoney(item.price)}
                    </p>

                    <div className="mt-1 flex min-w-0 flex-nowrap items-center gap-1.5 overflow-hidden text-[11px]">
                      {isCooking ? (
                        <span className="flex shrink-0 items-center gap-1 font-medium whitespace-nowrap text-[#92400E] dark:text-amber-400">
                          <span className="inline-block size-1.5 rounded-full bg-[#F59E0B]" />
                          Cooking
                        </span>
                      ) : (
                        <span className="flex shrink-0 items-center gap-1 font-medium whitespace-nowrap text-[#065F46] dark:text-emerald-400">
                          <span className="inline-block size-1.5 rounded-full bg-[#10B981]" />
                          Served
                        </span>
                      )}

                      {modifierText && (
                        <span
                          className="min-w-0 flex-1 truncate font-normal text-[#64748B] dark:text-zinc-400"
                          title={modifierText}
                        >
                          {modifierText}
                        </span>
                      )}
                    </div>

                    {item.notes && (
                      <p className="mt-1 rounded bg-[#EFF6FF] px-1.5 py-0.5 text-[11px] font-medium text-[#1E40AF]">
                        Catatan: {item.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-col items-end justify-between self-stretch py-0.5">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNoteItemId(isEditingThisNote ? null : item.id);
                          setNoteDraft(item.notes || "");
                        }}
                        className="cursor-pointer text-[11px] font-medium text-[#2563EB] hover:underline"
                      >
                        {item.notes ? "Edit note" : "+ Add note"}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(table.id, item.id)}
                        aria-label={`Hapus ${item.name}`}
                        title={`Hapus ${item.name}`}
                        className="flex size-5 cursor-pointer items-center justify-center rounded text-[#94A3B8] transition hover:bg-red-50 hover:text-[#9F1239]"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    </div>

                    <div className="border-specular-neutral mt-auto inline-flex h-6 items-center rounded-full bg-[#F4F4F6] p-0.5 select-none dark:bg-zinc-800">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(table.id, item.id, -1)}
                        aria-label={`Kurangi jumlah ${item.name}`}
                        className="flex size-5 cursor-pointer items-center justify-center rounded-full text-[#71717A] transition hover:bg-white hover:text-[#09090B] dark:hover:bg-card dark:hover:text-zinc-100"
                        title="Kurang"
                      >
                        <Minus className="size-2.5" />
                      </button>
                      <span className="min-w-5 text-center text-xs font-semibold text-[#09090B] tabular-nums dark:text-zinc-100">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(table.id, item.id, 1)}
                        aria-label={`Tambah jumlah ${item.name}`}
                        className="flex size-5 cursor-pointer items-center justify-center rounded-full text-[#71717A] transition hover:bg-white hover:text-[#09090B] dark:hover:bg-card dark:hover:text-zinc-100"
                        title="Tambah"
                      >
                        <Plus className="size-2.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {isEditingThisNote && (
                  <div className="border-specular-neutral flex items-center gap-1.5 rounded-[8px] bg-[#F8F8FA] p-1.5 dark:bg-zinc-900">
                    <input
                      type="text"
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          commitNoteEdit(item.id);
                        } else if (e.key === "Escape") {
                          setEditingNoteItemId(null);
                        }
                      }}
                      placeholder="Catatan dapur (cth: Tanpa ketumbar)..."
                      autoFocus
                      className="h-7 flex-1 rounded-[6px] bg-white px-2 text-xs text-[#09090B] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#2563EB] dark:bg-card dark:text-zinc-100"
                    />
                    <button
                      type="button"
                      onClick={() => commitNoteEdit(item.id)}
                      className="h-7 cursor-pointer rounded-[6px] bg-[#09090B] px-2.5 text-[11px] font-semibold text-white hover:bg-[#27272A]"
                    >
                      Simpan
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* 4. Bottom Pinned Checkout Footer */}
      <div className="shrink-0 border-t border-[#E4E4E7] bg-white px-5 pt-2.5 pb-4 dark:border-zinc-800 dark:bg-card">
        {/* Quick Actions (Collapsible container) */}
        <div className="mb-2.5">
          <button
            type="button"
            onClick={() => setIsQuickActionsCollapsed((prev) => !prev)}
            aria-expanded={!isQuickActionsCollapsed}
            aria-controls="pos-table-quick-actions"
            className="flex w-full cursor-pointer items-center justify-between rounded-[6px] py-1 text-left text-[11px] font-semibold tracking-[0.06em] text-[#64748B] uppercase transition-colors hover:text-[#09090B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:hover:text-zinc-200"
          >
            <span>QUICK ACTIONS</span>
            <ChevronUp
              className={cn(
                "size-3.5 transition-transform duration-200",
                isQuickActionsCollapsed && "rotate-180",
              )}
            />
          </button>

          <AnimatePresence initial={false}>
            {!isQuickActionsCollapsed && (
              <motion.div
                id="pos-table-quick-actions"
                key="pos-table-quick-actions"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-3 gap-[7px] pt-1.5">
                  {onOpenTransferModal ? (
                    <button
                      type="button"
                      disabled={!isSessionActive}
                      onClick={onOpenTransferModal}
                      className="border-specular-neutral flex h-[34px] cursor-pointer items-center justify-center gap-[5px] rounded-[8px] bg-[#F1F5F9] text-xs font-semibold text-[#0F172A] transition hover:bg-[#E2E8F0]/80 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-zinc-900 dark:text-zinc-200"
                    >
                      <MoveUpRight className="size-3 text-[#1E293B]" />
                      <span>Transfer</span>
                    </button>
                  ) : (
                    <Link
                      href={"/pos/meja/pindah-meja" as Route}
                      className="border-specular-neutral flex h-[34px] items-center justify-center gap-[5px] rounded-[8px] bg-[#F1F5F9] text-xs font-semibold text-[#0F172A] transition hover:bg-[#E2E8F0]/80 dark:bg-zinc-900 dark:text-zinc-200"
                    >
                      <MoveUpRight className="size-3 text-[#1E293B]" />
                      <span>Transfer</span>
                    </Link>
                  )}

                  {onOpenMergeModal ? (
                    <button
                      type="button"
                      disabled={!isSessionActive}
                      onClick={onOpenMergeModal}
                      className="border-specular-neutral flex h-[34px] cursor-pointer items-center justify-center gap-[5px] rounded-[8px] bg-[#F1F5F9] text-xs font-semibold text-[#0F172A] transition hover:bg-[#E2E8F0]/80 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-zinc-900 dark:text-zinc-200"
                    >
                      <Users className="size-3 text-[#1E293B]" />
                      <span>Merge</span>
                    </button>
                  ) : (
                    <Link
                      href={"/pos/meja/gabung-meja" as Route}
                      className="border-specular-neutral flex h-[34px] items-center justify-center gap-[5px] rounded-[8px] bg-[#F1F5F9] text-xs font-semibold text-[#0F172A] transition hover:bg-[#E2E8F0]/80 dark:bg-zinc-900 dark:text-zinc-200"
                    >
                      <Users className="size-3 text-[#1E293B]" />
                      <span>Merge</span>
                    </Link>
                  )}

                  <button
                    type="button"
                    disabled={!hasOrders}
                    onClick={() => onPrintBill(table.id)}
                    className="border-specular-neutral flex h-[34px] cursor-pointer items-center justify-center gap-[5px] rounded-[8px] bg-[#F1F5F9] text-xs font-semibold text-[#0F172A] transition hover:bg-[#E2E8F0]/80 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-zinc-900 dark:text-zinc-200"
                  >
                    <Printer className="size-3 text-[#1E293B]" />
                    <span>Reprint</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Summary Breakdown (100% IDR + WCAG AA compliant contrast) */}
        <div className="border-t border-[#E4E4E7] pt-3 dark:border-zinc-800">
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-[#64748B]">
              <span>Subtotal ({table.orders.length} items)</span>
              <span className="font-semibold text-[#0F172A] tabular-nums dark:text-zinc-100">
                {formatMoney(subtotal)}
              </span>
            </div>

            {effectiveDiscountPct > 0 && (
              <div className="flex justify-between text-[#64748B]">
                <span>
                  {table.isMember && effectiveDiscountPct === 10
                    ? "Member discount (10%)"
                    : `Discount (${effectiveDiscountPct}%)`}
                </span>
                <span className="font-semibold text-[#065F46] tabular-nums dark:text-emerald-400">
                  -{formatMoney(discountAmount)}
                </span>
              </div>
            )}

            {serviceCharge > 0 && (
              <div className="flex justify-between text-[#64748B]">
                <span>Service Charge</span>
                <span className="font-semibold text-[#0F172A] tabular-nums dark:text-zinc-100">
                  {formatMoney(serviceCharge)}
                </span>
              </div>
            )}

            <div className="flex justify-between text-[#64748B]">
              <span>Pajak</span>
              <span className="font-semibold text-[#0F172A] tabular-nums dark:text-zinc-100">
                {formatMoney(tax)}
              </span>
            </div>
          </div>

          {/* Total Due */}
          <div className="mt-2.5 flex items-baseline justify-between border-t border-[#E4E4E7] pt-2.5 dark:border-zinc-800">
            <div>
              <span className="text-xs font-normal text-[#09090B] dark:text-zinc-400">
                Total due
              </span>
              <div className="text-[22px] leading-tight font-bold tracking-[-0.025em] text-[#09090B] tabular-nums dark:text-zinc-100">
                {formatMoney(totalDue)}
              </div>
            </div>
            <span className="text-[11px] font-normal text-[#64748B]">
              {tax > 0 ? "incl. tax" : "netto"}
            </span>
          </div>

          {/* Secondary Actions (Waiter hanya boleh Hold; Split/Discount khusus kasir/admin) */}
          {!isWaiterRole && (
            <div className="mt-3 grid grid-cols-3 gap-[7px]">
              <button
                type="button"
                disabled={!hasOrders || isOrderPaid}
                onClick={() => (onOpenHoldModal ? onOpenHoldModal() : onOpenActivityModal(table))}
                className="border-specular-neutral flex h-[32px] cursor-pointer items-center justify-center gap-[5px] rounded-[8px] bg-[#F1F5F9] text-xs font-semibold text-[#0F172A] transition hover:bg-[#E2E8F0]/80 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <Pause className="size-3 text-[#1E293B]" />
                <span>Hold</span>
              </button>

              <button
                type="button"
                disabled={!hasOrders || isOrderPaid}
                onClick={() =>
                  onOpenSplitModal ? onOpenSplitModal() : toast.info("Pisah tagihan meja aktif.")
                }
                className="border-specular-neutral flex h-[32px] cursor-pointer items-center justify-center gap-[5px] rounded-[8px] bg-[#F1F5F9] text-xs font-semibold text-[#0F172A] transition hover:bg-[#E2E8F0]/80 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <Split className="size-3 text-[#1E293B]" />
                <span>Split</span>
              </button>

              <button
                type="button"
                disabled={!hasOrders || isOrderPaid}
                onClick={() =>
                  onOpenDiscountModal ? onOpenDiscountModal() : toast.info("Tambah diskon manual.")
                }
                className="border-specular-neutral flex h-[32px] cursor-pointer items-center justify-center gap-[5px] rounded-[8px] bg-[#F1F5F9] text-xs font-semibold text-[#0F172A] transition hover:bg-[#E2E8F0]/80 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <Percent className="size-3 text-[#1E293B]" />
                <span>Discount</span>
              </button>
            </div>
          )}

          {/* Primary Contextual Transaction CTA */}
          {isAvailable && onOpenStartSessionModal ? (
            <button
              type="button"
              onClick={onOpenStartSessionModal}
              style={{
                background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
              }}
              className="border-specular-primary mt-3 flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] text-sm font-semibold tracking-[-0.01em] text-white shadow-[0_4px_12px_-1px_rgba(13,40,24,0.22)] transition hover:opacity-95 active:scale-[0.99]"
            >
              <Plus className="size-4 text-white" />
              <span>Buka Sesi Meja ({table.number})</span>
            </button>
          ) : isOrderPaid && onMarkTableClean ? (
            <button
              type="button"
              onClick={() => onMarkTableClean(table.id)}
              style={{
                background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
              }}
              className="border-specular-primary mt-3 flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] text-sm font-semibold tracking-[-0.01em] text-white shadow-[0_4px_12px_-1px_rgba(13,40,24,0.22)] transition hover:opacity-95 active:scale-[0.99]"
            >
              <Check className="size-4 text-white" />
              <span>Tutup Meja &amp; Tandai Bersih</span>
            </button>
          ) : isBlocked ? (
            <button
              type="button"
              disabled
              className="mt-3 flex h-[48px] w-full cursor-not-allowed items-center justify-center gap-2 rounded-[12px] bg-[#E4E4E7] text-sm font-semibold text-[#52525B]"
            >
              <span>Meja Diblokir · Atur di Admin</span>
            </button>
          ) : isWaiterRole ? (
            <button
              type="button"
              disabled={!hasOrders}
              onClick={() =>
                onRequestBillFromWaiter
                  ? onRequestBillFromWaiter(table)
                  : toast.success(`Permintaan bill ${table.number} dikirim ke Kasir.`)
              }
              style={{
                background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
              }}
              className="border-specular-primary mt-3 flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] text-sm font-semibold tracking-[-0.01em] text-white shadow-[0_4px_12px_-1px_rgba(13,40,24,0.22)] transition hover:opacity-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Receipt className="size-4 text-white" />
              <span>Minta Kasir Proses Bill ({formatMoney(totalDue)})</span>
            </button>
          ) : onOpenPaymentModal ? (
            <button
              type="button"
              disabled={!hasOrders}
              onClick={onOpenPaymentModal}
              style={{
                background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
              }}
              className="border-specular-primary mt-3 flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] text-sm font-semibold tracking-[-0.01em] text-white shadow-[0_4px_12px_-1px_rgba(13,40,24,0.22)] transition hover:opacity-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <CreditCard className="size-4 text-white" />
              <span>Charge {formatMoney(totalDue)}</span>
            </button>
          ) : (
            <Link
              href={`/pos/bayar?meja=${table.id}` as Route}
              className="border-specular-primary mt-3 flex h-[48px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#09090B] text-sm font-semibold tracking-[-0.01em] text-white shadow-[0_4px_12px_-1px_rgba(13,40,24,0.22)] transition hover:opacity-95 active:scale-[0.99]"
            >
              <CreditCard className="size-4 text-white" />
              <span>Charge {formatMoney(totalDue)}</span>
            </Link>
          )}
        </div>
      </div>
    </aside>
  );
}
