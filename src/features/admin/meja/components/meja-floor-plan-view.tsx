"use client";

import { useState } from "react";
import { QrCode, Users, Move, Ban } from "lucide-react";
import type { AdminTableItem } from "../types";

interface MejaFloorPlanViewProps {
  tables: AdminTableItem[];
  onSelectTableQr: (table: AdminTableItem) => void;
}

type TableStatusFloor = "Terisi" | "Tersedia" | "Billing" | "Reserved";

interface FloorTableConfig {
  code: string;
  name: string;
  seats: number;
  status: TableStatusFloor;
  col: number; // 0 to 5
  row: number; // 0 to 2
  x: number;
  y: number;
}

// 14 tables exact coordinates matching Frame 2 AST
const FLOOR_TABLES: FloorTableConfig[] = [
  // Row 1 (y: 80)
  { code: "T-01", name: "Meja T-01", seats: 4, status: "Terisi", col: 0, row: 0, x: 28, y: 80 },
  { code: "T-02", name: "Meja T-02", seats: 2, status: "Tersedia", col: 1, row: 0, x: 184, y: 80 },
  { code: "T-03", name: "Meja T-03", seats: 4, status: "Billing", col: 2, row: 0, x: 340, y: 80 },
  { code: "T-04", name: "Meja T-04", seats: 4, status: "Terisi", col: 3, row: 0, x: 496, y: 80 },
  { code: "T-05", name: "Meja T-05", seats: 6, status: "Reserved", col: 4, row: 0, x: 652, y: 80 },
  { code: "T-06", name: "Meja T-06", seats: 2, status: "Tersedia", col: 5, row: 0, x: 808, y: 80 },

  // Row 2 (y: 204)
  { code: "T-07", name: "Meja T-07", seats: 4, status: "Terisi", col: 0, row: 1, x: 28, y: 204 },
  { code: "T-08", name: "Meja T-08", seats: 4, status: "Terisi", col: 1, row: 1, x: 184, y: 204 },
  { code: "T-09", name: "Meja T-09", seats: 2, status: "Tersedia", col: 2, row: 1, x: 340, y: 204 },
  { code: "T-10", name: "Meja T-10", seats: 4, status: "Tersedia", col: 3, row: 1, x: 496, y: 204 },
  { code: "T-11", name: "Meja T-11", seats: 4, status: "Terisi", col: 4, row: 1, x: 652, y: 204 },
  { code: "T-12", name: "Meja T-12", seats: 6, status: "Reserved", col: 5, row: 1, x: 808, y: 204 },

  // Row 3 (y: 328)
  { code: "T-13", name: "Meja T-13", seats: 8, status: "Tersedia", col: 0, row: 2, x: 28, y: 328 },
  { code: "T-14", name: "Meja T-14", seats: 4, status: "Tersedia", col: 1, row: 2, x: 184, y: 328 },
];

const STATUS_THEMES: Record<
  TableStatusFloor,
  {
    bodyBg: string;
    codeColor: string;
    seatsColor: string;
    badgeBg: string;
    badgeColor: string;
    chairBg: string;
    strokeTop: string;
    strokeBottom: string;
    chairStrokeTop: string;
    chairStrokeBottom: string;
  }
> = {
  Terisi: {
    bodyBg: "#FEF3C7",
    codeColor: "#78350F",
    seatsColor: "#92400E",
    badgeBg: "#FDE68A",
    badgeColor: "#78350F",
    chairBg: "#FDE68A",
    strokeTop: "#F59E0B",
    strokeBottom: "rgba(245, 158, 11, 0.15)",
    chairStrokeTop: "rgba(245, 158, 11, 0.70)",
    chairStrokeBottom: "rgba(245, 158, 11, 0.10)",
  },
  Tersedia: {
    bodyBg: "#F1F5F9",
    codeColor: "#0F172A",
    seatsColor: "#475569",
    badgeBg: "#E2E8F0",
    badgeColor: "#1E293B",
    chairBg: "#E2E8F0",
    strokeTop: "#94A3B8",
    strokeBottom: "rgba(148, 163, 184, 0.15)",
    chairStrokeTop: "rgba(148, 163, 184, 0.70)",
    chairStrokeBottom: "rgba(148, 163, 184, 0.10)",
  },
  Billing: {
    bodyBg: "#FFEDD5",
    codeColor: "#9A3412",
    seatsColor: "#9A3412",
    badgeBg: "#FED7AA",
    badgeColor: "#7C2D12",
    chairBg: "#FED7AA",
    strokeTop: "#F97316",
    strokeBottom: "rgba(249, 115, 22, 0.15)",
    chairStrokeTop: "rgba(249, 115, 22, 0.70)",
    chairStrokeBottom: "rgba(249, 115, 22, 0.10)",
  },
  Reserved: {
    bodyBg: "#F3E8FF",
    codeColor: "#5B21B6",
    seatsColor: "#6B21A8",
    badgeBg: "#E9D5FF",
    badgeColor: "#5B21B6",
    chairBg: "#E9D5FF",
    strokeTop: "#A855F7",
    strokeBottom: "rgba(168, 85, 247, 0.15)",
    chairStrokeTop: "rgba(168, 85, 247, 0.70)",
    chairStrokeBottom: "rgba(168, 85, 247, 0.10)",
  },
};

export function MejaFloorPlanView({ tables, onSelectTableQr }: MejaFloorPlanViewProps) {
  const [selectedTableCode, setSelectedTableCode] = useState<string>("T-04");
  const [activeAreaTab, setActiveAreaTab] = useState<string>("Lantai 1 · Main Hall (8)");
  const [zoom, setZoom] = useState<number>(100);
  const [isMoveMode, setIsMoveMode] = useState(false);
  const [blockedTables, setBlockedTables] = useState<Set<string>>(new Set());

  const selectedFloorTable =
    FLOOR_TABLES.find((t) => t.code === selectedTableCode) ?? FLOOR_TABLES[3];

  const handleKelolaQr = () => {
    const tableItem = tables.find((t) => t.code === selectedFloorTable.code);
    if (tableItem) {
      onSelectTableQr(tableItem);
    }
  };

  const handleToggleBlock = () => {
    setBlockedTables((prev) => {
      const next = new Set(prev);
      if (next.has(selectedFloorTable.code)) {
        next.delete(selectedFloorTable.code);
      } else {
        next.add(selectedFloorTable.code);
      }
      return next;
    });
  };

  return (
    <div
      className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs select-none"
      style={{
        border: "1px solid transparent",
        backgroundImage:
          "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
        backgroundOrigin: "border-box",
        backgroundClip: "padding-box, border-box",
      }}
    >
      {/* Area Bar (Figcraft Tab 2: size 984x59, pad 16px 20px) */}
      <div className="flex items-center justify-between border-b border-[#E4E4E7] bg-white px-5 py-3.5">
        {/* Area Pills */}
        <div className="flex items-center gap-1.5">
          {[
            { key: "Lantai 1 · Main Hall (8)", label: "Lantai 1 · Main Hall (8)" },
            { key: "Lantai 2 (4)", label: "Lantai 2 (4)" },
            { key: "Terrace (2)", label: "Terrace (2)" },
          ].map((pill) => {
            const isActive = activeAreaTab === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => setActiveAreaTab(pill.key)}
                className={`flex h-[27px] items-center justify-center rounded-full px-3 text-[12px] transition-all ${
                  isActive
                    ? "border border-blue-200/60 bg-[#EFF6FF] font-semibold text-[#2563EB] shadow-2xs"
                    : "bg-[#F4F4F5] font-medium text-[#52525B] hover:bg-zinc-200/80"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        {/* Right Info Note */}
        <span className="hidden text-[12px] text-[#71717A] italic sm:inline">
          Klik meja untuk atur posisi, kapasitas, atau lihat QR
        </span>
      </div>

      {/* Interactive Canvas Viewport Container (Figcraft Tab 2: size 984x496, bg #F8FAFC, rounded 12px) */}
      <div className="relative flex min-h-[500px] flex-1 items-center justify-center overflow-auto bg-[#F8FAFC] p-3 lg:p-4">
        {/* Fixed Width Canvas (984px x 496px) matching Figcraft AST */}
        <div
          className="relative h-[496px] w-[984px] shrink-0 overflow-hidden rounded-[12px] bg-[#F8FAFC] transition-transform duration-150"
          style={{
            transform: `scale(${zoom / 100})`,
            transformOrigin: "center center",
          }}
        >
          {/* Grid Lines H 80, 192, 304, 416 */}
          <div className="absolute inset-x-0 top-[80px] h-[1px] bg-[#EEF2F6]" />
          <div className="absolute inset-x-0 top-[192px] h-[1px] bg-[#EEF2F6]" />
          <div className="absolute inset-x-0 top-[304px] h-[1px] bg-[#EEF2F6]" />
          <div className="absolute inset-x-0 top-[416px] h-[1px] bg-[#EEF2F6]" />

          {/* Grid Lines V 158, 316, 474, 632, 790 */}
          <div className="absolute inset-y-0 left-[158px] w-[1px] bg-[#EEF2F6]" />
          <div className="absolute inset-y-0 left-[316px] w-[1px] bg-[#EEF2F6]" />
          <div className="absolute inset-y-0 left-[474px] w-[1px] bg-[#EEF2F6]" />
          <div className="absolute inset-y-0 left-[632px] w-[1px] bg-[#EEF2F6]" />
          <div className="absolute inset-y-0 left-[790px] w-[1px] bg-[#EEF2F6]" />

          {/* Zone Badge Pill (Top-Left: pos 16, 16, size 278x32) */}
          <div
            className="absolute top-4 left-4 z-10 flex h-[32px] items-center gap-2 rounded-[8px] bg-white px-3 shadow-2xs"
            style={{
              border: "1px solid transparent",
              backgroundImage:
                "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
            }}
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#2563EB]" />
            <span className="text-[12px] font-semibold text-[#09090B]">
              Lantai 1 · Area Utama (14 Meja · 58 Kursi)
            </span>
          </div>

          {/* Floating Admin Action Bar (Top: pos 368, 20, size 361x36) */}
          {selectedFloorTable && (
            <div
              className="absolute z-30 flex h-[36px] animate-in items-center gap-1 rounded-[10px] bg-white px-1.5 shadow-[0_4px_12px_rgba(9,9,11,0.10)] transition-all duration-100 fade-in"
              style={{
                left: `${Math.min(610, Math.max(200, selectedFloorTable.x - 128))}px`,
                top: `${Math.max(16, selectedFloorTable.y - 60)}px`,
                border: "1px solid transparent",
                backgroundImage:
                  "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                backgroundOrigin: "border-box",
                backgroundClip: "padding-box, border-box",
              }}
            >
              {/* Action · Kelola QR */}
              <button
                type="button"
                onClick={handleKelolaQr}
                className="flex h-[28px] items-center gap-1.5 rounded-[8px] bg-[#EFF6FF] px-2.5 text-[12px] font-semibold text-[#1D4ED8] shadow-2xs transition-colors hover:bg-blue-100"
              >
                <QrCode className="h-3.5 w-3.5 text-[#1D4ED8]" />
                <span>Kelola QR</span>
              </button>

              {/* Action · Atur Kursi */}
              <button
                type="button"
                className="flex h-[28px] items-center gap-1.5 rounded-[8px] px-2 text-[12px] font-medium text-[#09090B] transition-colors hover:bg-zinc-100"
              >
                <Users className="h-3.5 w-3.5 text-[#09090B]" />
                <span>{selectedFloorTable.seats} Kursi</span>
              </button>

              {/* Action · Pindah Posisi */}
              <button
                type="button"
                onClick={() => setIsMoveMode(!isMoveMode)}
                className={`flex h-[28px] items-center gap-1.5 rounded-[8px] px-2 text-[12px] font-medium transition-colors ${
                  isMoveMode ? "bg-zinc-900 text-white" : "text-[#09090B] hover:bg-zinc-100"
                }`}
              >
                <Move className="h-3.5 w-3.5" />
                <span>Pindah</span>
              </button>

              {/* Divider */}
              <div className="mx-0.5 h-[18px] w-[1px] bg-[#E4E4E7]" />

              {/* Action · Nonaktifkan Meja */}
              <button
                type="button"
                onClick={handleToggleBlock}
                className="flex h-[28px] items-center gap-1.5 rounded-[8px] px-2 text-[12px] font-medium text-[#B91C1C] transition-colors hover:bg-red-50"
              >
                <Ban className="h-3.5 w-3.5 text-[#B91C1C]" />
                <span>{blockedTables.has(selectedFloorTable.code) ? "Buka" : "Blokir"}</span>
              </button>
            </div>
          )}

          {/* Render All 14 Tables */}
          {FLOOR_TABLES.map((table) => {
            const isSelected = selectedFloorTable.code === table.code;
            const isBlocked = blockedTables.has(table.code);

            const theme = isBlocked
              ? {
                  bodyBg: "#F4F4F5",
                  codeColor: "#71717A",
                  seatsColor: "#A1A1AA",
                  badgeBg: "#E4E4E7",
                  badgeColor: "#52525B",
                  chairBg: "#E4E4E7",
                  strokeTop: "#D4D4D8",
                  strokeBottom: "rgba(212, 212, 216, 0.15)",
                  chairStrokeTop: "rgba(212, 212, 216, 0.70)",
                  chairStrokeBottom: "rgba(212, 212, 216, 0.10)",
                }
              : STATUS_THEMES[table.status];

            const statusText = isBlocked ? "Tersedia" : table.status;

            const chairGradientStyle = {
              backgroundColor: theme.chairBg,
              border: "1px solid transparent",
              backgroundImage: `linear-gradient(${theme.chairBg}, ${theme.chairBg}), linear-gradient(to bottom, ${theme.chairStrokeTop} 0%, ${theme.chairStrokeBottom} 100%)`,
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
            };

            return (
              <div
                key={table.code}
                onClick={() => setSelectedTableCode(table.code)}
                className="absolute cursor-pointer transition-transform select-none"
                style={{
                  left: `${table.x}px`,
                  top: `${table.y}px`,
                  width: "116px",
                  height: "100px",
                }}
              >
                {/* Dashed Selection Enclosure (if selected) */}
                {isSelected && (
                  <div
                    className="pointer-events-none absolute -inset-2 z-10 rounded-[16px] border-2 border-dashed border-[#2563EB]"
                    style={{ backgroundColor: "rgba(37, 99, 235, 0.04)" }}
                  >
                    {/* 4 Corner Handles: 7x7px white with blue stroke, rounded 2px */}
                    <span className="absolute -top-[4px] -left-[4px] h-[7px] w-[7px] rounded-[2px] border border-[#2563EB] bg-white" />
                    <span className="absolute -top-[4px] -right-[4px] h-[7px] w-[7px] rounded-[2px] border border-[#2563EB] bg-white" />
                    <span className="absolute -bottom-[4px] -left-[4px] h-[7px] w-[7px] rounded-[2px] border border-[#2563EB] bg-white" />
                    <span className="absolute -right-[4px] -bottom-[4px] h-[7px] w-[7px] rounded-[2px] border border-[#2563EB] bg-white" />
                  </div>
                )}

                {/* Table Container relative */}
                <div className="relative flex h-full w-full items-center justify-center">
                  {/* Chairs Top */}
                  {table.seats === 2 && (
                    <div
                      className="absolute top-0 left-1/2 h-[6px] w-[32px] -translate-x-1/2 rounded-[4px]"
                      style={chairGradientStyle}
                    />
                  )}
                  {table.seats === 4 && (
                    <div
                      className="absolute top-0 left-1/2 h-[6px] w-[32px] -translate-x-1/2 rounded-[4px]"
                      style={chairGradientStyle}
                    />
                  )}
                  {table.seats === 6 && (
                    <div className="absolute top-0 left-1/2 flex -translate-x-1/2 items-center gap-2">
                      <div className="h-[6px] w-[24px] rounded-[4px]" style={chairGradientStyle} />
                      <div className="h-[6px] w-[24px] rounded-[4px]" style={chairGradientStyle} />
                    </div>
                  )}
                  {table.seats === 8 && (
                    <div className="absolute top-0 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
                      <div className="h-[6px] w-[20px] rounded-[4px]" style={chairGradientStyle} />
                      <div className="h-[6px] w-[20px] rounded-[4px]" style={chairGradientStyle} />
                      <div className="h-[6px] w-[20px] rounded-[4px]" style={chairGradientStyle} />
                    </div>
                  )}

                  {/* Chairs Bottom */}
                  {table.seats === 2 && (
                    <div
                      className="absolute bottom-0 left-1/2 h-[6px] w-[32px] -translate-x-1/2 rounded-[4px]"
                      style={chairGradientStyle}
                    />
                  )}
                  {table.seats === 4 && (
                    <div
                      className="absolute bottom-0 left-1/2 h-[6px] w-[32px] -translate-x-1/2 rounded-[4px]"
                      style={chairGradientStyle}
                    />
                  )}
                  {table.seats === 6 && (
                    <div className="absolute bottom-0 left-1/2 flex -translate-x-1/2 items-center gap-2">
                      <div className="h-[6px] w-[24px] rounded-[4px]" style={chairGradientStyle} />
                      <div className="h-[6px] w-[24px] rounded-[4px]" style={chairGradientStyle} />
                    </div>
                  )}
                  {table.seats === 8 && (
                    <div className="absolute bottom-0 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
                      <div className="h-[6px] w-[20px] rounded-[4px]" style={chairGradientStyle} />
                      <div className="h-[6px] w-[20px] rounded-[4px]" style={chairGradientStyle} />
                      <div className="h-[6px] w-[20px] rounded-[4px]" style={chairGradientStyle} />
                    </div>
                  )}

                  {/* Chairs Left & Right (for 4, 6, 8 seats) */}
                  {table.seats >= 4 && (
                    <>
                      <div
                        className="absolute top-1/2 left-0 h-[32px] w-[6px] -translate-y-1/2 rounded-[4px]"
                        style={chairGradientStyle}
                      />
                      <div
                        className="absolute top-1/2 right-0 h-[32px] w-[6px] -translate-y-1/2 rounded-[4px]"
                        style={chairGradientStyle}
                      />
                    </>
                  )}

                  {/* Table Body (96x80px rounded 14px with exact gradient stroke) */}
                  <div
                    className="flex h-[80px] w-[96px] flex-col items-center justify-between rounded-[14px] p-2 shadow-2xs transition-all hover:brightness-98"
                    style={{
                      backgroundColor: theme.bodyBg,
                      border: "1px solid transparent",
                      backgroundImage: `linear-gradient(${theme.bodyBg}, ${theme.bodyBg}), linear-gradient(to bottom, ${theme.strokeTop} 0%, ${theme.strokeBottom} 100%)`,
                      backgroundOrigin: "border-box",
                      backgroundClip: "padding-box, border-box",
                    }}
                  >
                    {/* Table Code */}
                    <span
                      className="pt-0.5 text-[14px] leading-none font-semibold"
                      style={{ color: theme.codeColor }}
                    >
                      {table.code}
                    </span>

                    {/* Table Seats */}
                    <span
                      className="text-[12px] leading-none font-normal"
                      style={{ color: theme.seatsColor }}
                    >
                      {table.seats} Kursi
                    </span>

                    {/* Status Pill (h 20px, rounded-full) */}
                    <div
                      className="flex h-[20px] items-center justify-center rounded-full px-2.5 text-[12px] font-semibold"
                      style={{ backgroundColor: theme.badgeBg, color: theme.badgeColor }}
                    >
                      {statusText}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Canvas Status Legend (Bottom-Left: pos 16, 444, size 380x36) */}
          <div
            className="absolute bottom-4 left-4 z-20 flex h-[36px] items-center gap-4 rounded-[10px] bg-white px-4 shadow-2xs"
            style={{
              border: "1px solid transparent",
              backgroundImage:
                "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
            }}
          >
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#64748B]" />
              <span className="text-[12px] font-medium text-[#09090B]">Tersedia (6)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#D97706]" />
              <span className="text-[12px] font-medium text-[#09090B]">Terisi (5)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#EA580C]" />
              <span className="text-[12px] font-medium text-[#09090B]">Billing (1)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#7C3AED]" />
              <span className="text-[12px] font-medium text-[#09090B]">Reserved (2)</span>
            </div>
          </div>

          {/* Canvas Zoom Controls (Bottom-Right: pos 756, 444, size 180x36) */}
          <div
            className="absolute right-4 bottom-4 z-20 flex h-[36px] items-center gap-2 rounded-[10px] bg-white px-3 shadow-2xs"
            style={{
              border: "1px solid transparent",
              backgroundImage:
                "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
            }}
          >
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(60, z - 10))}
              className="px-1 text-[14px] font-medium text-[#475569] transition-colors hover:text-[#09090B]"
              title="Zoom Out"
            >
              −
            </button>
            <span className="min-w-[36px] text-center text-[12px] font-semibold text-[#09090B]">
              {zoom}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(140, z + 10))}
              className="px-1 text-[14px] font-medium text-[#475569] transition-colors hover:text-[#09090B]"
              title="Zoom In"
            >
              +
            </button>
            <div className="h-[16px] w-[1px] bg-[#E4E4E7]" />
            <button
              type="button"
              onClick={() => setZoom(100)}
              className="text-[12px] font-semibold text-[#2563EB] transition-all hover:underline"
            >
              Fit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
