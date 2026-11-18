"use client";

import { useState, useEffect, type CSSProperties } from "react";
import {
  Pencil,
  Link2,
  Plus,
  MoreVertical,
  GitMerge,
  Move,
  Settings,
  XCircle,
  Split,
  Users,
  Calendar,
  Check,
  Maximize2,
} from "lucide-react";
import { toast } from "sonner";
import { TableVisualNode } from "../table-visual-node";
import type { FloorTable } from "../../types";
import { INITIAL_TABLES } from "../../mock-data";
import { cn } from "@/lib/utils";

export type StudioMode = "edit" | "merge" | "add";

export interface PosTableStudioModalProps {
  isOpen: boolean;
  tables?: FloorTable[];
  initialMode?: StudioMode;
  onClose: () => void;
  onAddTable?: (tableNumber: string, capacity: number) => void;
  onSaveStudioChanges?: (payload: {
    selectedIds: string[];
    combineReceipt: boolean;
    mode: StudioMode;
  }) => void;
  onOpenSplitBill?: () => void;
}

const TABLE_ORDER_META: Record<
  string,
  { orderCode: string; menuCount: number; billRp: number; badgeKind: "terisi" | "reservasi" }
> = {
  "t-04": { orderCode: "#ORD-1082", menuCount: 3, billRp: 185000, badgeKind: "terisi" },
  "t-05": { orderCode: "#ORD-1085", menuCount: 2, billRp: 120000, badgeKind: "reservasi" },
  "t-02": { orderCode: "#ORD-1079", menuCount: 4, billRp: 240000, badgeKind: "terisi" },
  "t-07": { orderCode: "#ORD-1076", menuCount: 3, billRp: 195000, badgeKind: "terisi" },
  "t-08": { orderCode: "#ORD-1088", menuCount: 2, billRp: 145000, badgeKind: "terisi" },
  "t-09": { orderCode: "#ORD-1091", menuCount: 2, billRp: 110000, badgeKind: "terisi" },
  "t-12": { orderCode: "#ORD-1094", menuCount: 2, billRp: 150000, badgeKind: "reservasi" },
};

function formatRp(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

export function PosTableStudioModal({
  isOpen,
  tables = INITIAL_TABLES,
  initialMode = "edit",
  onClose,
  onAddTable,
  onSaveStudioChanges,
  onOpenSplitBill,
}: PosTableStudioModalProps) {
  const [studioMode, setStudioMode] = useState<StudioMode>(initialMode);
  const [selectedIds, setSelectedIds] = useState<string[]>(["t-04", "t-05"]);
  const [isPopoverOpen, setIsPopoverOpen] = useState<boolean>(true);
  const [combineReceipt, setCombineReceipt] = useState<boolean>(true);
  const [zoom, setZoom] = useState<number>(100);
  const [newTableNumber, setNewTableNumber] = useState<string>("T-15");
  const [newTableSeats, setNewTableSeats] = useState<number>(4);

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const floor1Tables = tables.filter((t) => t.zone === "1st Floor");
  const selectedTables = floor1Tables.filter((t) => selectedIds.includes(t.id));

  // Calculate bounding box of selected tables in the 6-col grid (for dashed box + floating pill)
  const COL_STEP = 136; // 98 + 38 gap
  const ROW_STEP = 116; // 88 + 28 gap
  const NODE_W = 98;
  const NODE_H = 88;

  const selectedIndices = selectedTables.map((t) => floor1Tables.findIndex((ft) => ft.id === t.id));
  const hasSelection = selectedIndices.length > 0;
  const minCol = hasSelection ? Math.min(...selectedIndices.map((i) => i % 6)) : 3;
  const maxCol = hasSelection ? Math.max(...selectedIndices.map((i) => i % 6)) : 4;
  const minRow = hasSelection ? Math.min(...selectedIndices.map((i) => Math.floor(i / 6))) : 0;
  const maxRow = hasSelection ? Math.max(...selectedIndices.map((i) => Math.floor(i / 6))) : 0;

  const boxLeft = minCol * COL_STEP - 11;
  const boxTop = minRow * ROW_STEP - 9;
  const boxWidth = (maxCol - minCol) * COL_STEP + NODE_W + 22;
  const boxHeight = (maxRow - minRow) * ROW_STEP + NODE_H + 18;

  const totalSeats = selectedTables.reduce((sum, t) => sum + t.capacity, 0);
  const seatExpr = selectedTables.map((t) => t.capacity).join("+");
  const totalBillRp = selectedTables.reduce((sum, t) => {
    const meta = TABLE_ORDER_META[t.id];
    return sum + (meta ? meta.billRp : 0);
  }, 0);

  function toggleTableSelect(tbl: FloorTable) {
    setSelectedIds((prev) => {
      if (prev.includes(tbl.id)) {
        const next = prev.filter((id) => id !== tbl.id);
        if (next.length === 0) setIsPopoverOpen(false);
        return next;
      }
      setIsPopoverOpen(true);
      return [...prev, tbl.id];
    });
  }

  const pillLabel =
    selectedTables.length > 0
      ? `${selectedTables.length} Meja Dipilih (${selectedTables.map((t) => t.number).join(" + ")})`
      : "Pilih meja di denah";

  const popoverBorderStyle: CSSProperties = {
    background:
      "linear-gradient(#FFFFFF, #FFFFFF) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.25) 100%) border-box",
    border: "1px solid transparent",
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[4px] select-none"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-[min(760px,92dvh)] w-full max-w-[1180px] flex-col overflow-hidden rounded-[16px] border border-[#E4E4E7] bg-white shadow-2xl">
        {/* 1. Modal Header (64px) */}
        <header className="flex h-[64px] shrink-0 items-center justify-between border-b border-[#F4F4F5] bg-white px-5">
          <div className="flex flex-col">
            <h2 className="text-[15px] leading-snug font-semibold text-[#18181B]">
              Denah Meja Interaktif
            </h2>
            <p className="text-[11px] font-normal text-[#71717A]">
              Lantai 1 · Area Utama ({floor1Tables.length} Meja Terdaftar)
            </p>
          </div>

          {/* Center Mode Switcher Tabs (350x37) */}
          <div className="flex h-[37px] items-center gap-1 rounded-[8px] border border-[#E4E4E7] bg-[#F4F4F5] p-1">
            <button
              type="button"
              onClick={() => setStudioMode("edit")}
              className={cn(
                "flex h-[29px] cursor-pointer items-center gap-1.5 rounded-[6px] px-3 text-[12px] transition-all",
                studioMode === "edit"
                  ? "border border-[#E4E4E7] bg-white font-semibold text-[#09090B] shadow-2xs"
                  : "font-medium text-[#52525B] hover:text-[#09090B]",
              )}
            >
              <Pencil className="size-3" />
              <span>Edit Meja</span>
            </button>

            <button
              type="button"
              onClick={() => setStudioMode("merge")}
              className={cn(
                "flex h-[29px] cursor-pointer items-center gap-1.5 rounded-[6px] px-3 text-[12px] transition-all",
                studioMode === "merge"
                  ? "border border-[#E4E4E7] bg-white font-semibold text-[#09090B] shadow-2xs"
                  : "font-medium text-[#52525B] hover:text-[#09090B]",
              )}
            >
              <Link2 className="size-3" />
              <span>Gabung Meja</span>
            </button>

            <button
              type="button"
              onClick={() => setStudioMode("add")}
              className={cn(
                "flex h-[29px] cursor-pointer items-center gap-1.5 rounded-[6px] px-3 text-[12px] transition-all",
                studioMode === "add"
                  ? "border border-[#E4E4E7] bg-white font-semibold text-[#09090B] shadow-2xs"
                  : "font-medium text-[#52525B] hover:text-[#09090B]",
              )}
            >
              <Plus className="size-3" />
              <span>Tambah Meja</span>
            </button>
          </div>

          {/* Right Action: Tutup Denah [ESC] */}
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
            }}
            className="flex h-[36px] cursor-pointer items-center justify-center rounded-[8px] px-4 text-[13px] font-semibold text-white shadow-xs transition hover:opacity-95 active:scale-[0.99]"
          >
            Tutup Denah [ESC]
          </button>
        </header>

        {/* 2. Modal Body Split (840fr Left Canvas + 340px Side Inspector) */}
        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* LEFT: Interactive Canvas Viewport */}
          <div className="relative flex min-w-0 flex-1 flex-col justify-between overflow-hidden bg-[#F8F8FA] p-5">
            {/* Top-left Location Pill */}
            <div className="relative z-10 flex items-center justify-between">
              <span className="inline-flex h-[26px] items-center rounded-full border border-[#E4E4E7] bg-white px-3 text-[11px] font-semibold text-[#09090B] shadow-2xs">
                Lantai 1 · Area Utama
              </span>
            </div>

            {/* Center Zoomable Interactive Tables Grid */}
            <div className="relative flex flex-1 items-center justify-center overflow-auto py-8">
              <div
                style={{
                  width: 5 * COL_STEP + NODE_W,
                  height: 2 * ROW_STEP + NODE_H,
                  transform: `scale(${zoom / 100})`,
                  transformOrigin: "center center",
                }}
                className="relative shrink-0 transition-transform duration-150"
              >
                {/* Dashed Selection Bounding Box */}
                {hasSelection && (
                  <div
                    style={{
                      left: boxLeft,
                      top: boxTop,
                      width: boxWidth,
                      height: boxHeight,
                    }}
                    className="pointer-events-none absolute z-10 rounded-[16px] border-[1.5px] border-dashed border-[#2563EB] bg-[#EFF6FF]/35 transition-all duration-150"
                  />
                )}

                {/* Floating Selection Pill + Three-dots Menu Trigger */}
                {hasSelection && (
                  <div
                    style={{
                      left: boxLeft + boxWidth / 2,
                      top: boxTop - 42,
                      transform: "translateX(-50%)",
                      ...popoverBorderStyle,
                    }}
                    className="absolute z-30 inline-flex h-[30px] items-center gap-2 rounded-full pr-1 pl-3 shadow-md"
                  >
                    <GitMerge className="size-3.5 text-[#2563EB]" />
                    <span className="text-[11.5px] font-semibold whitespace-nowrap text-[#09090B]">
                      {pillLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsPopoverOpen((o) => !o)}
                      title="Opsi Seleksi Meja"
                      className="flex size-[22px] cursor-pointer items-center justify-center rounded-full bg-[#09090B] text-white transition hover:bg-zinc-800"
                    >
                      <MoreVertical className="size-3" />
                    </button>
                  </div>
                )}

                {/* Action Options Popover (matching Figcraft 25769806022) */}
                {hasSelection && isPopoverOpen && (
                  <div
                    style={{
                      left: Math.min(boxLeft + boxWidth / 2 - 20, 5 * COL_STEP - 90),
                      top: boxTop - 4,
                      ...popoverBorderStyle,
                    }}
                    className="absolute z-40 flex w-[192px] flex-col gap-0.5 rounded-[12px] p-1.5 shadow-xl"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setStudioMode("merge");
                        setIsPopoverOpen(false);
                        toast.success(
                          `Mode gabung aktif untuk ${selectedTables.map((t) => t.number).join(" + ")}.`,
                        );
                      }}
                      className="flex h-[32px] w-full cursor-pointer items-center gap-2 rounded-[8px] bg-[#2563EB] px-2.5 text-[12px] font-semibold text-white transition hover:bg-[#1D4ED8]"
                    >
                      <GitMerge className="size-3.5" />
                      <span>Gabungkan Meja</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsPopoverOpen(false);
                        toast.info("Mode pindah posisi aktif. Klik meja untuk memindahkan.");
                      }}
                      className="flex h-[32px] w-full cursor-pointer items-center gap-2 rounded-[6px] px-2.5 text-[12px] font-medium text-[#18181B] transition hover:bg-[#F4F4F5]"
                    >
                      <Move className="size-3.5 text-[#71717A]" />
                      <span>Pindah Posisi</span>
                    </button>

                    <div className="my-0.5 h-px w-full bg-[#E4E4E7]" />

                    <button
                      type="button"
                      onClick={() => {
                        setIsPopoverOpen(false);
                        toast.info("Pengaturan kapasitas meja dibuka.");
                      }}
                      className="flex h-[32px] w-full cursor-pointer items-center gap-2 rounded-[6px] px-2.5 text-[12px] font-medium text-[#18181B] transition hover:bg-[#F4F4F5]"
                    >
                      <Settings className="size-3.5 text-[#71717A]" />
                      <span>Atur Kapasitas Meja</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedIds([]);
                        setIsPopoverOpen(false);
                      }}
                      className="flex h-[32px] w-full cursor-pointer items-center gap-2 rounded-[6px] px-2.5 text-[12px] font-medium text-[#DC2626] transition hover:bg-[#FEF2F2]"
                    >
                      <XCircle className="size-3.5 text-[#DC2626]" />
                      <span>Batalkan Seleksi</span>
                    </button>

                    <div className="my-0.5 h-px w-full bg-[#E4E4E7]" />

                    <button
                      type="button"
                      onClick={() => {
                        setIsPopoverOpen(false);
                        if (onOpenSplitBill) onOpenSplitBill();
                        else toast.info("Membuka modal Pisah Tagihan (Split).");
                      }}
                      className="flex h-[32px] w-full cursor-pointer items-center gap-2 rounded-[6px] px-2.5 text-[12px] font-medium text-[#18181B] transition hover:bg-[#F4F4F5]"
                    >
                      <Split className="size-3.5 text-[#71717A]" />
                      <span>Pisah Tagihan (Split)</span>
                    </button>
                  </div>
                )}

                {/* 14 Floor Plan Tables */}
                {floor1Tables.map((table, index) => {
                  const col = index % 6;
                  const row = Math.floor(index / 6);
                  const isPicked = selectedIds.includes(table.id);
                  const isDimmed = hasSelection && !isPicked;

                  return (
                    <div
                      key={table.id}
                      style={{
                        left: col * COL_STEP,
                        top: row * ROW_STEP,
                      }}
                      className={cn(
                        "absolute z-20 transition-opacity duration-150",
                        isDimmed ? "opacity-45 hover:opacity-80" : "opacity-100",
                      )}
                    >
                      <TableVisualNode
                        table={table}
                        isSelected={false}
                        onSelect={toggleTableSelect}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom-Right Zoom Widget (172x34) */}
            <div className="relative z-10 flex justify-end">
              <div className="inline-flex h-[34px] items-center gap-3 rounded-[8px] border border-[#E4E4E7] bg-white px-3.5 text-[11.5px] shadow-2xs">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(80, z - 10))}
                  className="cursor-pointer text-[13px] font-semibold text-[#09090B] hover:text-[#2563EB]"
                >
                  −
                </button>
                <span className="min-w-[36px] text-center font-semibold text-[#09090B] tabular-nums">
                  {zoom}% ▾
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(120, z + 10))}
                  className="cursor-pointer text-[13px] font-semibold text-[#09090B] hover:text-[#2563EB]"
                >
                  +
                </button>
                <span className="h-[14px] w-px bg-[#E4E4E7]" />
                <button
                  type="button"
                  onClick={() => setZoom(100)}
                  className="inline-flex cursor-pointer items-center gap-1 font-medium text-[#71717A] hover:text-[#09090B]"
                >
                  <Maximize2 className="size-3" />
                  <span>Fit</span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: 340px Side Inspector Panel */}
          <aside className="flex w-[340px] shrink-0 flex-col justify-between border-l border-[#F4F4F5] bg-white p-5">
            {studioMode === "add" ? (
              <div className="flex flex-1 flex-col justify-between">
                <div className="flex flex-col gap-4">
                  <div>
                    <h3 className="text-[14px] font-semibold text-[#09090B]">Tambah Meja Baru</h3>
                    <p className="mt-0.5 text-[11px] text-[#71717A]">
                      Meja baru akan ditambahkan ke Lantai 1 · Area Utama.
                    </p>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[12px] font-semibold text-[#09090B]">Kode Meja</label>
                    <input
                      type="text"
                      value={newTableNumber}
                      onChange={(e) => setNewTableNumber(e.target.value)}
                      placeholder="Contoh: T-15"
                      className="h-[38px] rounded-[8px] border border-[#E4E4E7] bg-white px-3 text-[12.5px] font-medium text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[12px] font-semibold text-[#09090B]">
                      Kapasitas Kursi
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[2, 4, 6].map((cap) => (
                        <button
                          key={cap}
                          type="button"
                          onClick={() => setNewTableSeats(cap)}
                          className={cn(
                            "h-[36px] cursor-pointer rounded-[8px] border text-[12px] font-semibold transition",
                            newTableSeats === cap
                              ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]"
                              : "border-[#E4E4E7] bg-white text-[#52525B] hover:bg-[#FAFAFA]",
                          )}
                        >
                          {cap} Kursi
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!newTableNumber.trim()) return;
                      onAddTable?.(newTableNumber.trim().toUpperCase(), newTableSeats);
                      setStudioMode("edit");
                    }}
                    style={{
                      background:
                        "linear-gradient(135deg, #525252 0%, #0A0A0A 100%) padding-box, linear-gradient(to bottom, rgba(255,255,255,0.50) 0%, rgba(255,255,255,0.05) 100%) border-box",
                      border: "1px solid transparent",
                    }}
                    className="flex h-[38px] w-full cursor-pointer items-center justify-center rounded-[10px] text-[13px] font-semibold text-white transition hover:opacity-95"
                  >
                    + Tambahkan ke Denah
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-4 overflow-y-auto">
                  {/* Inspector Header */}
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-[14px] font-semibold text-[#09090B]">
                        Ringkasan Penggabungan
                      </h3>
                      <span className="inline-flex h-[20px] items-center rounded-full border border-[#E4E4E7] bg-[#F4F4F6] px-2.5 text-[10.5px] font-semibold text-[#18181B]">
                        {selectedTables.length} Meja Aktif
                      </span>
                    </div>
                    <p className="text-[11px] font-normal text-[#71717A]">
                      {selectedTables.length >= 2
                        ? "Kedua meja memiliki pesanan yang akan disatukan."
                        : "Klik minimal 2 meja pada denah untuk menggabungkan."}
                    </p>
                  </div>

                  {/* Table Cards Stack */}
                  <div className="flex flex-col gap-2.5">
                    {selectedTables.length === 0 ? (
                      <div className="rounded-[10px] border border-dashed border-[#E4E4E7] bg-[#FAFAFA] py-8 text-center text-[11.5px] text-[#71717A]">
                        Belum ada meja yang dipilih.
                      </div>
                    ) : (
                      selectedTables.map((tbl, idx) => {
                        const meta = TABLE_ORDER_META[tbl.id] ?? {
                          orderCode: `#ORD-10${80 + idx}`,
                          menuCount: 2,
                          billRp: 95000,
                          badgeKind: tbl.status === "RESERVED" ? "reservasi" : "terisi",
                        };

                        return (
                          <div key={tbl.id} className="flex flex-col gap-2.5">
                            {idx > 0 && (
                              <span className="text-center text-[10.5px] font-semibold text-[#71717A]">
                                + Disatukan dengan
                              </span>
                            )}
                            <div className="flex flex-col gap-2 rounded-[8px] border border-[#E4E4E7] bg-[#FAFAFA] p-3">
                              <div className="flex items-center justify-between">
                                <span className="text-[12.5px] font-semibold text-[#09090B]">
                                  Meja {tbl.number} ({tbl.capacity} Kursi)
                                </span>
                                {meta.badgeKind === "reservasi" ? (
                                  <span className="inline-flex h-[22px] items-center gap-1 rounded-[6px] border border-[#BFDBFE] bg-[#EFF6FF] px-2 text-[10.5px] font-semibold text-[#1D4ED8]">
                                    <Calendar className="size-3" />
                                    Reservasi
                                  </span>
                                ) : (
                                  <span className="inline-flex h-[22px] items-center gap-1 rounded-[6px] border border-[#FDE68A] bg-[#FEF3C7] px-2 text-[10.5px] font-semibold text-[#92400E]">
                                    <Users className="size-3" />
                                    Terisi
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="text-[#71717A]">
                                  Pesanan: {meta.orderCode} ({meta.menuCount} Menu)
                                </span>
                                <span className="font-semibold text-[#09090B] tabular-nums">
                                  {formatRp(meta.billRp)}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Consolidated Totals Box */}
                  <div className="flex flex-col gap-2 rounded-[8px] border border-[#E4E4E7] bg-[#F8F8FA] p-3">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#71717A]">Total Kapasitas Gabungan</span>
                      <span className="font-semibold text-[#09090B] tabular-nums">
                        {totalSeats} Kursi {seatExpr ? `(${seatExpr})` : ""}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-semibold text-[#09090B]">
                        Akumulasi Tagihan Bersama
                      </span>
                      <span className="text-[14px] font-semibold text-[#09090B] tabular-nums">
                        {formatRp(totalBillRp)}
                      </span>
                    </div>
                  </div>

                  {/* Checkbox Row */}
                  <button
                    type="button"
                    onClick={() => setCombineReceipt((v) => !v)}
                    className="flex cursor-pointer items-center gap-2 text-left"
                  >
                    <span
                      className={cn(
                        "flex size-[16px] shrink-0 items-center justify-center rounded-[4px] transition",
                        combineReceipt
                          ? "bg-[#09090B] text-white"
                          : "border border-[#D4D4D8] bg-white",
                      )}
                    >
                      {combineReceipt && <Check className="size-2.5 stroke-[2.8]" />}
                    </span>
                    <span className="text-[11px] font-normal text-[#09090B]">
                      Satukan pencetakan struk kasir saat checkout
                    </span>
                  </button>
                </div>

                {/* Bottom Action Stack */}
                <div className="flex flex-col gap-2 pt-4">
                  <button
                    type="button"
                    disabled={selectedTables.length === 0}
                    onClick={() =>
                      onSaveStudioChanges?.({
                        selectedIds,
                        combineReceipt,
                        mode: studioMode,
                      })
                    }
                    style={{
                      background:
                        "linear-gradient(135deg, #525252 0%, #0A0A0A 100%) padding-box, linear-gradient(to bottom, rgba(255,255,255,0.50) 0%, rgba(255,255,255,0.05) 100%) border-box",
                      border: "1px solid transparent",
                    }}
                    className="flex h-[38px] w-full cursor-pointer items-center justify-center rounded-[10px] text-[13px] font-semibold text-white shadow-xs transition hover:opacity-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Simpan &amp; Terapkan Perubahan
                  </button>
                  <p className="text-center text-[10px] font-normal text-[#71717A]">
                    Perubahan denah akan langsung tercermin di terminal kasir.
                  </p>
                </div>
              </>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
