"use client";

import { useState, useEffect, type CSSProperties } from "react";
import { ArrowLeftRight, Link2, X, Check, ArrowDown, Plus, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type TransferMergeMode = "pindah" | "gabung";

export interface PosTransferMergeModalProps {
  isOpen: boolean;
  initialMode?: TransferMergeMode;
  sourceTableCode?: string;
  onClose: () => void;
  onConfirmTransfer?: (payload: {
    fromCode: string;
    toCode: string;
    reason: string;
    moveBillAndKot: boolean;
  }) => void;
  onConfirmMerge?: (payload: {
    masterCode: string;
    partnerCode: string;
    combinedTotalRp: number;
    combineReceipt: boolean;
  }) => void;
}

interface ModalFloorTable {
  code: string;
  seats: number;
  kind: "available" | "occupied" | "reserved";
  guestLabel?: string;
  guestCount?: number;
  itemCount?: number;
  billRp?: number;
  row: number; // 0..2
  col: number; // 0..5
}

const MODAL_FLOOR_TABLES: ModalFloorTable[] = [
  { code: "T-01", seats: 4, kind: "available", row: 0, col: 0 },
  {
    code: "T-02",
    seats: 4,
    kind: "occupied",
    guestLabel: "Tamu M-02",
    guestCount: 3,
    itemCount: 4,
    billRp: 420000,
    row: 0,
    col: 1,
  },
  { code: "T-03", seats: 4, kind: "available", row: 0, col: 2 },
  {
    code: "T-04",
    seats: 4,
    kind: "occupied",
    guestLabel: "Bpk. Hendra",
    guestCount: 4,
    itemCount: 5,
    billRp: 673200,
    row: 0,
    col: 3,
  },
  { code: "T-05", seats: 4, kind: "reserved", row: 0, col: 4 },
  { code: "T-06", seats: 2, kind: "available", row: 0, col: 5 },

  { code: "T-07", seats: 2, kind: "available", row: 1, col: 0 },
  { code: "T-08", seats: 4, kind: "available", row: 1, col: 1 },
  {
    code: "T-09",
    seats: 2,
    kind: "occupied",
    guestLabel: "Ibu Rina",
    guestCount: 2,
    itemCount: 3,
    billRp: 245000,
    row: 1,
    col: 2,
  },
  { code: "T-10", seats: 4, kind: "available", row: 1, col: 3 },
  { code: "T-11", seats: 2, kind: "available", row: 1, col: 4 },
  { code: "T-12", seats: 4, kind: "reserved", row: 1, col: 5 },

  { code: "T-13", seats: 6, kind: "available", row: 2, col: 0 },
  { code: "T-14", seats: 6, kind: "available", row: 2, col: 1 },
];

const TRANSFER_REASONS = [
  "Pindah area dekat jendela / AC",
  "Tamu tambah orang / butuh kapasitas lebih besar",
  "Meja asal butuh pembersihan / perbaikan",
  "Permintaan khusus tamu (area tenang)",
];

function formatRp(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

function normalizeTableCode(code?: string): string {
  if (!code) return "T-04";
  const match = code.match(/^T-(\d)$/i);
  if (match) return `T-0${match[1]}`;
  return code.toUpperCase();
}

const CARD_BORDER_STYLE: CSSProperties = {
  background:
    "linear-gradient(#FFFFFF, #FFFFFF) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.10) 100%) border-box",
  border: "1px solid transparent",
};

const SURFACE_BORDER_STYLE: CSSProperties = {
  background:
    "linear-gradient(#FAFAFA, #FAFAFA) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.10) 100%) border-box",
  border: "1px solid transparent",
};

const BLUE_CARD_STYLE: CSSProperties = {
  background:
    "linear-gradient(#EFF6FF, #EFF6FF) padding-box, linear-gradient(to bottom, #2563EB 0%, rgba(37,99,235,0.35) 100%) border-box",
  border: "1px solid transparent",
};

export function PosTransferMergeModal({
  isOpen,
  initialMode = "pindah",
  sourceTableCode = "T-04",
  onClose,
  onConfirmTransfer,
  onConfirmMerge,
}: PosTransferMergeModalProps) {
  const [mode, setMode] = useState<TransferMergeMode>(initialMode);
  const [transferTarget, setTransferTarget] = useState<string>("T-10");
  const [mergePartner, setMergePartner] = useState<string>("T-02");
  const [reason, setReason] = useState<string>(TRANSFER_REASONS[0]);
  const [moveBillAndKot, setMoveBillAndKot] = useState<boolean>(true);
  const [combineReceipt, setCombineReceipt] = useState<boolean>(true);
  const [zoom, setZoom] = useState<number>(100);

  const normalizedSource = normalizeTableCode(sourceTableCode);
  const masterTable =
    MODAL_FLOOR_TABLES.find((t) => t.code === normalizedSource) || MODAL_FLOOR_TABLES[3];

  const selectedTransferTable =
    MODAL_FLOOR_TABLES.find((t) => t.code === transferTarget) || MODAL_FLOOR_TABLES[9];
  const selectedMergeTable =
    MODAL_FLOOR_TABLES.find((t) => t.code === mergePartner) || MODAL_FLOOR_TABLES[1];

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const availableTables = MODAL_FLOOR_TABLES.filter((t) => t.kind === "available");
  const otherOccupiedTables = MODAL_FLOOR_TABLES.filter(
    (t) => t.kind === "occupied" && t.code !== masterTable.code,
  );
  const masterBill = masterTable.billRp ?? 673200;
  const partnerBill = selectedMergeTable.billRp ?? 420000;
  const combinedTotal = masterBill + partnerBill;
  const combinedGuests = (masterTable.guestCount ?? 4) + (selectedMergeTable.guestCount ?? 3);
  const combinedItems = (masterTable.itemCount ?? 5) + (selectedMergeTable.itemCount ?? 4);

  // Compute grid geometry for dynamic SVG connectors (6 cols x 3 rows inside 748px container)
  const COL_STEP = 122; // 98px node + 24px gap
  const ROW_STEP = 140; // 88px node + 52px gap
  const NODE_W = 98;
  const NODE_H = 88;
  const GRID_PAD_X = 24;
  const GRID_PAD_Y = 58;

  function getNodeCenter(tbl: ModalFloorTable) {
    return {
      row: tbl.row,
      col: tbl.col,
      x: GRID_PAD_X + tbl.col * COL_STEP + NODE_W / 2,
      y: GRID_PAD_Y + tbl.row * ROW_STEP + NODE_H / 2,
      top: GRID_PAD_Y + tbl.row * ROW_STEP,
      bottom: GRID_PAD_Y + tbl.row * ROW_STEP + NODE_H,
      left: GRID_PAD_X + tbl.col * COL_STEP,
    };
  }

  const srcPos = getNodeCenter(masterTable);
  const dstPos = getNodeCenter(mode === "pindah" ? selectedTransferTable : selectedMergeTable);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[4px] select-none"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          background:
            "linear-gradient(#FFFFFF, #FFFFFF) padding-box, linear-gradient(to bottom, #E4E4E7 0%, rgba(228,228,231,0.10) 100%) border-box",
          border: "1px solid transparent",
        }}
        className="flex h-[min(760px,92dvh)] w-full max-w-[1180px] flex-col overflow-hidden rounded-[16px] shadow-2xl"
      >
        {/* 1. Modal Header (64px) */}
        <header className="flex h-[64px] shrink-0 items-center justify-between border-b border-[#E4E4E7] bg-white px-5">
          <div className="flex flex-col">
            <h2 className="text-[16px] leading-snug font-semibold text-[#09090B]">
              Pindah &amp; Gabung Meja — {masterTable.code}
            </h2>
            <p className="text-[12px] font-normal text-[#475569]">
              {mode === "pindah"
                ? "Lantai 1 · Area Utama (Pilih meja kosong di denah untuk memindahkan sesi)"
                : "Lantai 1 · Area Utama (Satukan dua meja terisi ke dalam satu Master Bill)"}
            </p>
          </div>

          {/* Center Mode Segmented Switch */}
          <div className="flex h-[36px] items-center gap-1 rounded-[10px] bg-[#F1F5F9] p-1">
            <button
              type="button"
              onClick={() => setMode("pindah")}
              style={mode === "pindah" ? CARD_BORDER_STYLE : undefined}
              className={cn(
                "flex h-[28px] cursor-pointer items-center gap-1.5 rounded-[8px] px-3 text-[12px] transition-all",
                mode === "pindah"
                  ? "font-semibold text-[#09090B] shadow-2xs"
                  : "font-medium text-[#475569] hover:text-[#09090B]",
              )}
            >
              <ArrowLeftRight
                className={cn(
                  "size-[13px]",
                  mode === "pindah" ? "text-[#2563EB]" : "text-[#475569]",
                )}
              />
              <span>Pindah Meja</span>
            </button>

            <button
              type="button"
              onClick={() => setMode("gabung")}
              style={mode === "gabung" ? CARD_BORDER_STYLE : undefined}
              className={cn(
                "flex h-[28px] cursor-pointer items-center gap-1.5 rounded-[8px] px-3 text-[12px] transition-all",
                mode === "gabung"
                  ? "font-semibold text-[#09090B] shadow-2xs"
                  : "font-medium text-[#475569] hover:text-[#09090B]",
              )}
            >
              <Link2
                className={cn(
                  "size-[13px]",
                  mode === "gabung" ? "text-[#2563EB]" : "text-[#475569]",
                )}
              />
              <span>Gabung Meja</span>
            </button>
          </div>

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            style={CARD_BORDER_STYLE}
            className="flex h-[32px] cursor-pointer items-center gap-1.5 rounded-[8px] px-3 text-[12px] font-semibold text-[#09090B] transition hover:bg-[#F8FAFC]"
          >
            <X className="size-[13px] text-[#475569]" />
            <span>Tutup</span>
          </button>
        </header>

        {/* 2. Modal Body Split (Canvas Left + 357px Inspector Right) */}
        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* LEFT: Interactive Canvas Viewport */}
          <div
            style={{
              backgroundColor: "#F8FAFC",
              backgroundImage:
                "linear-gradient(to right, #EEF2F6 1px, transparent 1px), linear-gradient(to bottom, #EEF2F6 1px, transparent 1px)",
              backgroundSize: "136px 128px",
            }}
            className="relative flex min-w-0 flex-1 flex-col justify-between overflow-hidden p-4"
          >
            {/* Top Status Pills */}
            <div className="relative z-10 flex items-center justify-between gap-2">
              <div
                style={CARD_BORDER_STYLE}
                className="inline-flex h-[32px] items-center gap-2 rounded-[8px] px-3 text-[12px] font-semibold text-[#09090B] shadow-2xs"
              >
                <span className="size-[8px] rounded-full bg-[#2563EB]" />
                <span>
                  {mode === "pindah"
                    ? `Lantai 1 · Area Utama (${availableTables.length - 1} Tersedia · 1 Tujuan)`
                    : `Lantai 1 · Area Utama (${otherOccupiedTables.length} Meja Siap Digabung)`}
                </span>
              </div>

              <div
                style={CARD_BORDER_STYLE}
                className="inline-flex h-[32px] items-center rounded-[8px] px-3 text-[12px] font-normal text-[#475569] shadow-2xs"
              >
                {mode === "pindah"
                  ? "Meja terisi lain diredupkan otomatis"
                  : "Meja kosong/reserved diredupkan"}
              </div>
            </div>

            {/* Center Zoomable Interactive Floor Diagram */}
            <div className="relative flex flex-1 items-center justify-center overflow-auto">
              <div
                style={{
                  width: GRID_PAD_X * 2 + 5 * COL_STEP + NODE_W,
                  height: GRID_PAD_Y + 2 * ROW_STEP + NODE_H + 36,
                  transform: `scale(${zoom / 100})`,
                  transformOrigin: "center center",
                }}
                className="relative shrink-0 transition-transform duration-150"
              >
                {/* SVG Connector Layer */}
                <svg
                  className="pointer-events-none absolute inset-0 z-10 size-full overflow-visible"
                  fill="none"
                >
                  {mode === "pindah" ? (
                    <>
                      {srcPos.col === dstPos.col && dstPos.row > srcPos.row ? (
                        <>
                          <line
                            x1={srcPos.x}
                            y1={srcPos.bottom + 6}
                            x2={dstPos.x}
                            y2={dstPos.top - 12}
                            stroke="#2563EB"
                            strokeWidth="1.75"
                          />
                          <polyline
                            points={`${dstPos.x - 5},${dstPos.top - 17} ${dstPos.x},${dstPos.top - 11} ${dstPos.x + 5},${dstPos.top - 17}`}
                            stroke="#2563EB"
                            strokeWidth="1.75"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </>
                      ) : (
                        <>
                          <path
                            d={`M ${srcPos.x} ${srcPos.bottom + 6} L ${srcPos.x} ${(srcPos.bottom + dstPos.top) / 2} L ${dstPos.x} ${(srcPos.bottom + dstPos.top) / 2} L ${dstPos.x} ${dstPos.top - 12}`}
                            stroke="#2563EB"
                            strokeWidth="1.75"
                            strokeLinejoin="round"
                          />
                          <polyline
                            points={`${dstPos.x - 5},${dstPos.top - 17} ${dstPos.x},${dstPos.top - 11} ${dstPos.x + 5},${dstPos.top - 17}`}
                            stroke="#2563EB"
                            strokeWidth="1.75"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </>
                      )}
                    </>
                  ) : (
                    /* Merge Bridge Bracket Connector across top */
                    <path
                      d={`M ${dstPos.x} ${dstPos.top - 10} L ${dstPos.x} ${Math.min(srcPos.top, dstPos.top) - 38} L ${srcPos.x} ${Math.min(srcPos.top, dstPos.top) - 38} L ${srcPos.x} ${srcPos.top - 6}`}
                      stroke="#2563EB"
                      strokeWidth="1.75"
                      strokeLinejoin="round"
                    />
                  )}
                </svg>

                {/* Connector Badge Pill */}
                {mode === "pindah" ? (
                  <div
                    style={{
                      left:
                        srcPos.col === dstPos.col ? srcPos.x + 14 : (srcPos.x + dstPos.x) / 2 - 47,
                      top: (srcPos.bottom + dstPos.top) / 2 - 12,
                      ...BLUE_CARD_STYLE,
                    }}
                    className="pointer-events-none absolute z-30 inline-flex h-[24px] items-center rounded-full px-3 text-[11.5px] font-semibold text-[#1D4ED8] shadow-2xs"
                  >
                    {masterTable.code} → {selectedTransferTable.code}
                  </div>
                ) : (
                  <div
                    style={{
                      left: (srcPos.x + dstPos.x) / 2,
                      top: Math.min(srcPos.top, dstPos.top) - 50,
                      transform: "translateX(-50%)",
                      ...BLUE_CARD_STYLE,
                    }}
                    className="pointer-events-none absolute z-30 inline-flex h-[24px] items-center rounded-full px-3 text-[11.5px] font-semibold whitespace-nowrap text-[#1D4ED8] shadow-2xs"
                  >
                    Gabung {selectedMergeTable.code} + {masterTable.code}
                  </div>
                )}

                {/* Master / Source Black Pill */}
                <div
                  style={{
                    left: srcPos.x,
                    top: mode === "pindah" ? srcPos.top - 32 : srcPos.bottom + 8,
                    transform: "translateX(-50%)",
                  }}
                  className="pointer-events-none absolute z-30 inline-flex h-[24px] items-center rounded-full bg-[#09090B] px-3 text-[11.5px] font-semibold whitespace-nowrap text-white shadow-xs"
                >
                  {mode === "pindah" ? "Meja Asal" : "Meja Utama"}
                </div>

                {/* Dashed Target Enclosure */}
                <div
                  style={{
                    left: dstPos.left - 8,
                    top: dstPos.top - 8,
                    width: NODE_W + 16,
                    height: NODE_H + 16,
                  }}
                  className="pointer-events-none absolute z-10 rounded-[16px] border-[1.5px] border-dashed border-[#2563EB] bg-[#2563EB]/[0.04]"
                />

                {/* 14 Interactive Table Nodes */}
                {MODAL_FLOOR_TABLES.map((tbl) => {
                  const pos = getNodeCenter(tbl);
                  const isMaster = tbl.code === masterTable.code;
                  const isSelectedTarget =
                    mode === "pindah" ? tbl.code === transferTarget : tbl.code === mergePartner;
                  const isSelectable =
                    mode === "pindah"
                      ? tbl.kind === "available"
                      : tbl.kind === "occupied" && !isMaster;
                  const isDimmed = !isMaster && !isSelectedTarget && !isSelectable;

                  // Determine theme colors matching Figcraft 25769815221..25769815338
                  let bodyFill = "#F1F5F9";
                  let strokeTop = "#94A3B8";
                  let strokeBot = "rgba(148,163,184,0.15)";
                  let chairFill = "#E2E8F0";
                  let chairTop = "rgba(148,163,184,0.70)";
                  let chairBot = "rgba(148,163,184,0.10)";
                  let codeColor = "#0F172A";
                  let seatColor = "#475569";
                  let pillBg = "";
                  let pillColor = "";
                  let pillText = "";
                  let shadow: string | undefined;

                  if (isSelectedTarget) {
                    bodyFill = "#EFF6FF";
                    strokeTop = "#2563EB";
                    strokeBot = "rgba(37,99,235,0.50)";
                    chairFill = "#BFDBFE";
                    chairTop = "rgba(37,99,235,0.85)";
                    chairBot = "rgba(37,99,235,0.30)";
                    codeColor = "#1E3A8A";
                    seatColor = "#1D4ED8";
                    pillBg = "#DBEAFE";
                    pillColor = "#1E40AF";
                    pillText = mode === "pindah" ? "Tujuan" : "Digabung";
                  } else if (isMaster) {
                    bodyFill = "#FEF3C7";
                    strokeTop = "#F59E0B";
                    strokeBot = "rgba(245,158,11,0.50)";
                    chairFill = "#FDE68A";
                    chairTop = "rgba(245,158,11,0.85)";
                    chairBot = "rgba(245,158,11,0.30)";
                    codeColor = "#78350F";
                    seatColor = "#92400E";
                    pillBg = "#FDE68A";
                    pillColor = "#78350F";
                    pillText = mode === "pindah" ? "Terisi" : "Master";
                    shadow = "0 4px 14px rgba(245,158,11,0.33), 0 0 12px 1px rgba(245,158,11,0.22)";
                  } else if (tbl.kind === "occupied") {
                    bodyFill = "#FEF3C7";
                    strokeTop = "#F59E0B";
                    strokeBot = "rgba(245,158,11,0.15)";
                    chairFill = "#FDE68A";
                    chairTop = "rgba(245,158,11,0.70)";
                    chairBot = "rgba(245,158,11,0.10)";
                    codeColor = "#78350F";
                    seatColor = "#92400E";
                    pillBg = "#FDE68A";
                    pillColor = "#78350F";
                    pillText = "Terisi";
                  } else if (tbl.kind === "reserved") {
                    bodyFill = "#F3E8FF";
                    strokeTop = "#A855F7";
                    strokeBot = "rgba(168,85,247,0.15)";
                    chairFill = "#E9D5FF";
                    chairTop = "rgba(168,85,247,0.70)";
                    chairBot = "rgba(168,85,247,0.10)";
                    codeColor = "#5B21B6";
                    seatColor = "#6B21A8";
                    pillBg = "#E9D5FF";
                    pillColor = "#5B21B6";
                    pillText = "Reserved";
                  }

                  const chairStyle: CSSProperties = {
                    background: `linear-gradient(${chairFill}, ${chairFill}) padding-box, linear-gradient(180deg, ${chairTop} 0%, ${chairBot} 100%) border-box`,
                    border: "1px solid transparent",
                  };

                  const bodyStyle: CSSProperties = {
                    background: `linear-gradient(${bodyFill}, ${bodyFill}) padding-box, linear-gradient(180deg, ${strokeTop} 0%, ${strokeBot} 100%) border-box`,
                    border:
                      isSelectedTarget || isMaster
                        ? "1.5px solid transparent"
                        : "1px solid transparent",
                    boxShadow: shadow,
                  };

                  return (
                    <button
                      key={tbl.code}
                      type="button"
                      disabled={!isSelectable}
                      onClick={() => {
                        if (!isSelectable) return;
                        if (mode === "pindah") setTransferTarget(tbl.code);
                        else setMergePartner(tbl.code);
                      }}
                      style={{
                        left: pos.left,
                        top: pos.top,
                        width: NODE_W,
                        height: NODE_H,
                      }}
                      className={cn(
                        "absolute z-20 flex items-center justify-center transition-all duration-150 focus:outline-none",
                        isSelectable ? "cursor-pointer hover:-translate-y-0.5" : "cursor-default",
                        isDimmed && "opacity-55",
                      )}
                    >
                      {/* Top chairs */}
                      {tbl.seats >= 6 ? (
                        <>
                          <span
                            style={chairStyle}
                            className="absolute top-0 left-[18px] h-[5px] w-[24px] rounded-[3px]"
                          />
                          <span
                            style={chairStyle}
                            className="absolute top-0 left-[56px] h-[5px] w-[24px] rounded-[3px]"
                          />
                        </>
                      ) : (
                        <span
                          style={chairStyle}
                          className="absolute top-0 left-[34px] h-[5px] w-[30px] rounded-[3px]"
                        />
                      )}

                      {/* Bottom chairs */}
                      {tbl.seats >= 6 ? (
                        <>
                          <span
                            style={chairStyle}
                            className="absolute bottom-0 left-[18px] h-[5px] w-[24px] rounded-[3px]"
                          />
                          <span
                            style={chairStyle}
                            className="absolute right-[18px] bottom-0 h-[5px] w-[24px] rounded-[3px]"
                          />
                        </>
                      ) : (
                        <span
                          style={chairStyle}
                          className="absolute bottom-0 left-[34px] h-[5px] w-[30px] rounded-[3px]"
                        />
                      )}

                      {/* Side chairs for >= 4 seats */}
                      {tbl.seats >= 4 && (
                        <>
                          <span
                            style={chairStyle}
                            className="absolute top-[30px] left-0 h-[28px] w-[5px] rounded-[3px]"
                          />
                          <span
                            style={chairStyle}
                            className="absolute top-[30px] right-0 h-[28px] w-[5px] rounded-[3px]"
                          />
                        </>
                      )}

                      {/* Body */}
                      <div
                        style={bodyStyle}
                        className="flex h-[74px] w-[84px] flex-col items-center justify-center gap-[2px] rounded-[12px] p-1"
                      >
                        <span
                          style={{ color: codeColor }}
                          className="text-[14px] leading-tight font-semibold"
                        >
                          {tbl.code}
                        </span>
                        <span
                          style={{ color: seatColor }}
                          className="text-[11.5px] leading-none font-normal"
                        >
                          {tbl.seats} Kursi
                        </span>
                        {pillText && (
                          <span
                            style={{ backgroundColor: pillBg, color: pillColor }}
                            className="mt-[2px] inline-flex h-[18px] items-center rounded-full px-[6px] text-[10.5px] leading-none font-semibold"
                          >
                            {pillText}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Legend & Zoom Controls */}
            <div className="relative z-10 flex items-center justify-between gap-2">
              <div
                style={CARD_BORDER_STYLE}
                className="inline-flex h-[36px] items-center gap-4 rounded-[10px] px-3.5 text-[12px] font-medium text-[#09090B] shadow-2xs"
              >
                {mode === "pindah" ? (
                  <>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-[8px] rounded-full bg-[#D97706]" />
                      Asal ({masterTable.code})
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-[8px] rounded-full bg-[#2563EB]" />
                      Tujuan ({selectedTransferTable.code})
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-[8px] rounded-full bg-[#64748B]" />
                      Tersedia ({availableTables.length - 1})
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-[8px] rounded-full bg-[#A1A1AA]" />
                      Sibuk (4)
                    </span>
                  </>
                ) : (
                  <>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-[8px] rounded-full bg-[#D97706]" />
                      Master ({masterTable.code})
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-[8px] rounded-full bg-[#2563EB]" />
                      Digabung ({selectedMergeTable.code})
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-[8px] rounded-full bg-[#F59E0B]" />
                      Terisi Lain ({Math.max(0, otherOccupiedTables.length - 1)})
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-[8px] rounded-full bg-[#94A3B8]" />
                      Non-Aktif (11)
                    </span>
                  </>
                )}
              </div>

              <div
                style={CARD_BORDER_STYLE}
                className="inline-flex h-[36px] items-center gap-3 rounded-[10px] px-3.5 text-[12px] shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(80, z - 10))}
                  className="cursor-pointer text-[14px] font-medium text-[#475569] hover:text-[#09090B]"
                >
                  −
                </button>
                <span className="min-w-[34px] text-center font-semibold text-[#09090B] tabular-nums">
                  {zoom}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(120, z + 10))}
                  className="cursor-pointer text-[14px] font-medium text-[#475569] hover:text-[#09090B]"
                >
                  +
                </button>
                <span className="h-[16px] w-px bg-[#E4E4E7]" />
                <button
                  type="button"
                  onClick={() => setZoom(100)}
                  className="cursor-pointer font-semibold text-[#2563EB] hover:underline"
                >
                  Fit
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: 357px Inspector Panel */}
          <aside className="flex w-[357px] shrink-0 flex-col justify-between border-l border-[#E4E4E7] bg-white p-5">
            {mode === "pindah" ? (
              <>
                <div className="flex flex-col gap-4 overflow-y-auto">
                  <div>
                    <h3 className="text-[16px] font-semibold text-[#09090B]">
                      Ringkasan Pemindahan
                    </h3>
                    <p className="mt-0.5 text-[12px] font-normal text-[#475569]">
                      Sesi tamu, tiket KOT dapur, dan tagihan aktif
                    </p>
                  </div>

                  {/* Transfer Summary Card */}
                  <div
                    style={SURFACE_BORDER_STYLE}
                    className="flex flex-col gap-2.5 rounded-[12px] p-3"
                  >
                    <div style={CARD_BORDER_STYLE} className="rounded-[10px] p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[13px] font-semibold text-[#09090B]">
                          Asal: Meja {masterTable.code} (Lantai 1)
                        </span>
                        <span className="inline-flex h-[20px] items-center rounded-full bg-[#FEF3C7] px-2 text-[11px] font-semibold text-[#92400E]">
                          Terisi
                        </span>
                      </div>
                      <p className="mt-1.5 text-[11.5px] font-normal text-[#475569]">
                        {masterTable.guestLabel ?? "Bpk. Hendra"} · {masterTable.guestCount ?? 4}{" "}
                        Tamu · {masterTable.itemCount ?? 5} Item · {formatRp(masterBill)}
                      </p>
                    </div>

                    <div className="flex items-center justify-center gap-1 text-[11.5px] font-medium text-[#2563EB]">
                      <ArrowDown className="size-3" />
                      <span>Dipindahkan ke</span>
                    </div>

                    <div style={BLUE_CARD_STYLE} className="rounded-[10px] p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[13px] font-semibold text-[#1E3A8A]">
                          Tujuan: Meja {selectedTransferTable.code}
                        </span>
                        <span className="inline-flex h-[20px] items-center rounded-full bg-[#DBEAFE] px-2 text-[11px] font-semibold text-[#1D4ED8]">
                          {selectedTransferTable.seats} Kursi
                        </span>
                      </div>
                      <p className="mt-1.5 text-[11.5px] font-normal text-[#1D4ED8]">
                        Area Utama · Kosong &amp; pas untuk {selectedTransferTable.seats} tamu
                      </p>
                    </div>
                  </div>

                  {/* Alasan Perpindahan */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[12px] font-semibold text-[#09090B]">
                      Alasan Perpindahan
                    </label>
                    <div className="relative">
                      <select
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        style={CARD_BORDER_STYLE}
                        className="h-[40px] w-full cursor-pointer appearance-none rounded-[10px] pr-9 pl-3 text-[12px] font-medium text-[#09090B] focus:outline-none"
                      >
                        {TRANSFER_REASONS.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-[#64748B]" />
                    </div>
                  </div>

                  {/* KOT Checkbox Row */}
                  <button
                    type="button"
                    onClick={() => setMoveBillAndKot((v) => !v)}
                    style={SURFACE_BORDER_STYLE}
                    className="flex cursor-pointer items-start gap-2.5 rounded-[10px] p-3 text-left"
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-[5px] transition",
                        moveBillAndKot
                          ? "bg-[#2563EB] text-white"
                          : "border border-[#CBD5E1] bg-white",
                      )}
                    >
                      {moveBillAndKot && <Check className="size-3 stroke-[2.6]" />}
                    </span>
                    <span className="text-[12px] leading-snug font-normal text-[#09090B]">
                      Pindahkan tagihan ({formatRp(masterBill)}) dan tiket KOT dapur otomatis ke{" "}
                      {selectedTransferTable.code}
                    </span>
                  </button>
                </div>

                {/* Footer */}
                <div className="flex flex-col gap-3 border-t border-[#E4E4E7] pt-3.5">
                  <p className="text-[12px] font-normal text-[#475569]">
                    Tercatat otomatis di log kasir &amp; layar dapur
                  </p>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={onClose}
                      style={CARD_BORDER_STYLE}
                      className="flex h-[44px] w-[72px] shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-[13px] font-semibold text-[#09090B] transition hover:bg-[#F8FAFC]"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onConfirmTransfer?.({
                          fromCode: masterTable.code,
                          toCode: selectedTransferTable.code,
                          reason,
                          moveBillAndKot,
                        })
                      }
                      style={{
                        background:
                          "linear-gradient(135deg, #525252 0%, #0A0A0A 100%) padding-box, linear-gradient(to bottom, rgba(255,255,255,0.50) 0%, rgba(255,255,255,0.05) 100%) border-box",
                        border: "1px solid transparent",
                      }}
                      className="flex h-[44px] flex-1 cursor-pointer items-center justify-center rounded-[10px] text-[13px] font-semibold text-white shadow-xs transition hover:opacity-95 active:scale-[0.99]"
                    >
                      Konfirmasi Pindah ke {selectedTransferTable.code}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-col gap-3.5 overflow-y-auto">
                  <div>
                    <h3 className="text-[16px] font-semibold text-[#09090B]">
                      Ringkasan Penggabungan
                    </h3>
                    <p className="mt-0.5 text-[12px] font-normal text-[#475569]">
                      Tagihan Meja {selectedMergeTable.code} akan disatukan ke Master{" "}
                      {masterTable.code}
                    </p>
                  </div>

                  {/* Merged Tables Card */}
                  <div
                    style={SURFACE_BORDER_STYLE}
                    className="flex flex-col gap-2.5 rounded-[12px] p-3"
                  >
                    <div style={CARD_BORDER_STYLE} className="rounded-[10px] p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[13px] font-semibold text-[#09090B]">
                          Meja {masterTable.code} (Utama)
                        </span>
                        <span className="inline-flex h-[20px] items-center rounded-full bg-[#FEF3C7] px-2 text-[11px] font-semibold text-[#92400E]">
                          {masterTable.seats} Kursi
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-[11.5px]">
                        <span className="text-[#475569]">
                          {masterTable.guestLabel ?? "Bpk. Hendra"} · {masterTable.guestCount ?? 4}{" "}
                          Tamu · {masterTable.itemCount ?? 5} Item
                        </span>
                        <span className="font-semibold text-[#09090B] tabular-nums">
                          {formatRp(masterBill)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-center gap-1 text-[11.5px] font-medium text-[#2563EB]">
                      <Plus className="size-3" />
                      <span>Digabungkan dengan</span>
                    </div>

                    <div style={BLUE_CARD_STYLE} className="rounded-[10px] p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[13px] font-semibold text-[#1E3A8A]">
                          Meja {selectedMergeTable.code} (Digabung)
                        </span>
                        <span className="inline-flex h-[20px] items-center rounded-full bg-[#DBEAFE] px-2 text-[11px] font-semibold text-[#1D4ED8]">
                          {selectedMergeTable.seats} Kursi
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-[11.5px]">
                        <span className="text-[#1D4ED8]">
                          {selectedMergeTable.guestLabel ?? "Tamu M-02"} ·{" "}
                          {selectedMergeTable.guestCount ?? 3} Tamu ·{" "}
                          {selectedMergeTable.itemCount ?? 4} Item
                        </span>
                        <span className="font-semibold text-[#1E3A8A] tabular-nums">
                          {formatRp(partnerBill)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Simulasi Master Bill Card */}
                  <div
                    style={SURFACE_BORDER_STYLE}
                    className="flex flex-col gap-2.5 rounded-[12px] p-3.5"
                  >
                    <span className="text-[14px] font-semibold text-[#09090B]">
                      Simulasi Master Bill
                    </span>
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="text-[#475569]">Total Tamu</span>
                      <span className="font-semibold text-[#09090B] tabular-nums">
                        {combinedGuests} Tamu ({masterTable.guestCount ?? 4} +{" "}
                        {selectedMergeTable.guestCount ?? 3})
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="text-[#475569]">Total Item</span>
                      <span className="font-semibold text-[#09090B] tabular-nums">
                        {combinedItems} Item ({masterTable.itemCount ?? 5} +{" "}
                        {selectedMergeTable.itemCount ?? 4})
                      </span>
                    </div>
                    <div className="h-px w-full bg-[#E4E4E7]" />
                    <div className="flex items-center justify-between">
                      <span className="text-[13px] font-semibold text-[#09090B]">
                        Total Gabungan
                      </span>
                      <span className="text-[16px] font-semibold text-[#2563EB] tabular-nums">
                        {formatRp(combinedTotal)}
                      </span>
                    </div>
                  </div>

                  {/* Combine Receipt Checkbox Row */}
                  <button
                    type="button"
                    onClick={() => setCombineReceipt((v) => !v)}
                    style={SURFACE_BORDER_STYLE}
                    className="flex cursor-pointer items-start gap-2.5 rounded-[10px] p-3 text-left"
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-[5px] transition",
                        combineReceipt
                          ? "bg-[#2563EB] text-white"
                          : "border border-[#CBD5E1] bg-white",
                      )}
                    >
                      {combineReceipt && <Check className="size-3 stroke-[2.6]" />}
                    </span>
                    <span className="text-[12px] leading-snug font-normal text-[#09090B]">
                      Pindahkan tagihan {selectedMergeTable.code} &amp; satukan struk kasir di
                      Master {masterTable.code}
                    </span>
                  </button>
                </div>

                {/* Footer */}
                <div className="flex flex-col gap-3 border-t border-[#E4E4E7] pt-3.5">
                  <p className="text-[12px] font-normal text-[#475569]">
                    Tercatat otomatis di log supervisor
                  </p>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={onClose}
                      style={CARD_BORDER_STYLE}
                      className="flex h-[44px] w-[72px] shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-[13px] font-semibold text-[#09090B] transition hover:bg-[#F8FAFC]"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onConfirmMerge?.({
                          masterCode: masterTable.code,
                          partnerCode: selectedMergeTable.code,
                          combinedTotalRp: combinedTotal,
                          combineReceipt,
                        })
                      }
                      style={{
                        background:
                          "linear-gradient(135deg, #525252 0%, #0A0A0A 100%) padding-box, linear-gradient(to bottom, rgba(255,255,255,0.50) 0%, rgba(255,255,255,0.05) 100%) border-box",
                        border: "1px solid transparent",
                      }}
                      className="flex h-[44px] flex-1 cursor-pointer items-center justify-center rounded-[10px] text-[13px] font-semibold text-white tabular-nums shadow-xs transition hover:opacity-95 active:scale-[0.99]"
                    >
                      Gabung · {formatRp(combinedTotal)}
                    </button>
                  </div>
                </div>
              </>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
