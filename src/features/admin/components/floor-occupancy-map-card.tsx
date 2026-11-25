"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { ArrowUpRight, QrCode, Users } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ADMIN_TABLES_DATA } from "@/features/admin/meja/data";
import type { AdminTableItem, TableArea, TableFloorStatus } from "@/features/admin/meja/types";

type VisualFloorStatus = TableFloorStatus | "Diblokir";

const STATUS_THEMES: Record<
  VisualFloorStatus,
  {
    bodyBg: string;
    codeColor: string;
    seatsColor: string;
    badgeBg: string;
    badgeColor: string;
    chairBg: string;
    strokeTop: string;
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
    chairStrokeTop: "rgba(168, 85, 247, 0.70)",
    chairStrokeBottom: "rgba(168, 85, 247, 0.10)",
  },
  Diblokir: {
    bodyBg: "#E4E4E7",
    codeColor: "#52525B",
    seatsColor: "#71717A",
    badgeBg: "#D4D4D8",
    badgeColor: "#3F3F46",
    chairBg: "#D4D4D8",
    strokeTop: "#A1A1AA",
    chairStrokeTop: "rgba(161, 161, 170, 0.70)",
    chairStrokeBottom: "rgba(161, 161, 170, 0.10)",
  },
};

function getVisualStatus(table: AdminTableItem): VisualFloorStatus {
  return table.status === "Nonaktif" ? "Diblokir" : table.floorStatus;
}

export function FloorOccupancyMapCard() {
  const [selectedArea, setSelectedArea] = useState<TableArea>("Semua");
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);

  const areaCounts = useMemo(
    () => ({
      all: ADMIN_TABLES_DATA.length,
      lantai1: ADMIN_TABLES_DATA.filter((t) => t.areaGroup === "Lantai 1").length,
      lantai2: ADMIN_TABLES_DATA.filter((t) => t.areaGroup === "Lantai 2").length,
      terrace: ADMIN_TABLES_DATA.filter((t) => t.areaGroup === "Terrace").length,
    }),
    [],
  );

  const filteredTables = useMemo(() => {
    if (selectedArea === "Semua") return ADMIN_TABLES_DATA;
    return ADMIN_TABLES_DATA.filter((t) => t.areaGroup === selectedArea);
  }, [selectedArea]);

  const statusCounts = useMemo(() => {
    const counts: Record<VisualFloorStatus, number> = {
      Tersedia: 0,
      Terisi: 0,
      Billing: 0,
      Reserved: 0,
      Diblokir: 0,
    };
    for (const table of filteredTables) {
      counts[getVisualStatus(table)] += 1;
    }
    return counts;
  }, [filteredTables]);

  const occupiedCount = statusCounts.Terisi + statusCounts.Billing;
  const occupancyPct =
    filteredTables.length > 0 ? ((occupiedCount / filteredTables.length) * 100).toFixed(1) : "0.0";

  const selectedTable = selectedTableId
    ? (filteredTables.find((t) => t.id === selectedTableId) ?? null)
    : null;

  const areaPills: Array<{ key: TableArea; label: string }> = [
    { key: "Semua", label: `Semua (${areaCounts.all})` },
    { key: "Lantai 1", label: `Lantai 1 (${areaCounts.lantai1})` },
    { key: "Lantai 2", label: `Lantai 2 (${areaCounts.lantai2})` },
    { key: "Terrace", label: `Terrace (${areaCounts.terrace})` },
  ];

  return (
    <div className="border-specular-neutral flex w-full flex-col gap-3.5 rounded-2xl bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.02)] select-none">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-[16px] font-semibold text-[#09090B]">Peta Okupansi Meja</h2>
          <span className="border-specular-status inline-flex h-[24px] items-center rounded-full bg-[#FEF3C7] px-2.5 text-[11.5px] font-medium text-[#92400E] tabular-nums [--specular-color:#F59E0B]">
            {occupiedCount} dari {filteredTables.length} Terisi ({occupancyPct}%)
          </span>
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span className="text-[11.5px] font-medium text-[#71717A]">Live Sync</span>
          </div>
        </div>

        {/* Right Area Filter Pills + Link to /admin/meja */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
            {areaPills.map((pill) => {
              const isActive = selectedArea === pill.key;
              return (
                <button
                  key={pill.key}
                  type="button"
                  onClick={() => {
                    setSelectedArea(pill.key);
                    setSelectedTableId(null);
                  }}
                  className={`flex h-[28px] shrink-0 cursor-pointer items-center justify-center rounded-full px-3 text-[12px] font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? "border-specular-status bg-[#EFF6FF] text-[#2563EB] [--specular-color:#2563EB]"
                      : "bg-[#F4F4F5] text-[#52525B] hover:text-[#09090B]"
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          <Link
            href={"/admin/meja" as Route}
            className="border-specular-neutral inline-flex h-[28px] shrink-0 items-center gap-1 rounded-[8px] bg-white px-2.5 text-[12px] font-medium whitespace-nowrap text-[#09090B] shadow-2xs transition-colors hover:bg-zinc-50"
          >
            <span>Kelola Denah</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#71717A]" />
          </Link>
        </div>
      </div>

      {/* Blueprint Grid Map Canvas (matching /admin/meja visual language) */}
      <div
        className="border-specular-neutral flex w-full flex-col gap-3.5 rounded-[14px] bg-[#F8FAFC] p-4"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(226, 232, 240, 0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(226, 232, 240, 0.45) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      >
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7">
          {filteredTables.map((table) => {
            const visualStatus = getVisualStatus(table);
            const theme = STATUS_THEMES[visualStatus];
            const isSelected = selectedTableId === table.id;

            const chairGradientStyle = {
              backgroundColor: theme.chairBg,
              border: "1px solid transparent",
              backgroundImage: `linear-gradient(${theme.chairBg}, ${theme.chairBg}), linear-gradient(to bottom, ${theme.chairStrokeTop} 0%, ${theme.chairStrokeBottom} 100%)`,
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
            };

            return (
              <motion.button
                key={table.id}
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setSelectedTableId(isSelected ? null : table.id)}
                aria-label={`${table.name}, ${table.capacity} kursi, status ${visualStatus}`}
                className="group relative mx-auto flex h-[100px] w-[108px] cursor-pointer items-center justify-center focus:outline-none"
              >
                {/* Selection Outline */}
                {isSelected && (
                  <span
                    className="pointer-events-none absolute -inset-1 z-10 rounded-[16px] border-2 border-dashed border-[#2563EB]"
                    style={{ backgroundColor: "rgba(37, 99, 235, 0.05)" }}
                  />
                )}

                {/* Chairs Top */}
                {(table.capacity === 2 || table.capacity === 4) && (
                  <span
                    className="absolute top-0 left-1/2 h-[5px] w-[28px] -translate-x-1/2 rounded-[4px]"
                    style={chairGradientStyle}
                  />
                )}
                {table.capacity === 6 && (
                  <span className="absolute top-0 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
                    <span className="h-[5px] w-[20px] rounded-[4px]" style={chairGradientStyle} />
                    <span className="h-[5px] w-[20px] rounded-[4px]" style={chairGradientStyle} />
                  </span>
                )}
                {table.capacity >= 8 && (
                  <span className="absolute top-0 left-1/2 flex -translate-x-1/2 items-center gap-1">
                    <span className="h-[5px] w-[16px] rounded-[4px]" style={chairGradientStyle} />
                    <span className="h-[5px] w-[16px] rounded-[4px]" style={chairGradientStyle} />
                    <span className="h-[5px] w-[16px] rounded-[4px]" style={chairGradientStyle} />
                  </span>
                )}

                {/* Chairs Bottom */}
                {(table.capacity === 2 || table.capacity === 4) && (
                  <span
                    className="absolute bottom-0 left-1/2 h-[5px] w-[28px] -translate-x-1/2 rounded-[4px]"
                    style={chairGradientStyle}
                  />
                )}
                {table.capacity === 6 && (
                  <span className="absolute bottom-0 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
                    <span className="h-[5px] w-[20px] rounded-[4px]" style={chairGradientStyle} />
                    <span className="h-[5px] w-[20px] rounded-[4px]" style={chairGradientStyle} />
                  </span>
                )}
                {table.capacity >= 8 && (
                  <span className="absolute right-auto bottom-0 left-1/2 flex -translate-x-1/2 items-center gap-1">
                    <span className="h-[5px] w-[16px] rounded-[4px]" style={chairGradientStyle} />
                    <span className="h-[5px] w-[16px] rounded-[4px]" style={chairGradientStyle} />
                    <span className="h-[5px] w-[16px] rounded-[4px]" style={chairGradientStyle} />
                  </span>
                )}

                {/* Chairs Left & Right (4+ seats) */}
                {table.capacity >= 4 && (
                  <>
                    <span
                      className="absolute top-1/2 left-0 h-[28px] w-[5px] -translate-y-1/2 rounded-[4px]"
                      style={chairGradientStyle}
                    />
                    <span
                      className="absolute top-1/2 right-0 h-[28px] w-[5px] -translate-y-1/2 rounded-[4px]"
                      style={chairGradientStyle}
                    />
                  </>
                )}

                {/* Table Squircle Body */}
                <div
                  className="relative flex h-[78px] w-[88px] flex-col items-center justify-center rounded-[14px] shadow-2xs transition-shadow group-hover:shadow-sm"
                  style={{
                    backgroundColor: theme.bodyBg,
                    border: "1px solid transparent",
                    backgroundImage: `linear-gradient(${theme.bodyBg}, ${theme.bodyBg}), linear-gradient(to bottom, ${theme.strokeTop} 0%, rgba(255,255,255,0.2) 100%)`,
                    backgroundOrigin: "border-box",
                    backgroundClip: "padding-box, border-box",
                  }}
                >
                  <span
                    className="text-[13px] leading-tight font-bold tracking-tight"
                    style={{ color: theme.codeColor }}
                  >
                    {table.code}
                  </span>
                  <span
                    className="mt-0.5 text-[10.5px] leading-tight font-medium tabular-nums"
                    style={{ color: theme.seatsColor }}
                  >
                    {table.capacity} Kursi
                  </span>
                  <span
                    className="mt-1 rounded-full px-2 py-0.5 text-[9.5px] leading-none font-semibold"
                    style={{
                      backgroundColor: theme.badgeBg,
                      color: theme.badgeColor,
                    }}
                  >
                    {visualStatus}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Selected Table Quick Summary */}
        <AnimatePresence>
          {selectedTable && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="border-specular-neutral flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-white px-3.5 py-2.5 text-[12px] shadow-2xs"
            >
              <div className="flex flex-wrap items-center gap-3 text-[#52525B]">
                <span className="font-semibold text-[#09090B]">
                  {selectedTable.code} · {selectedTable.area}
                </span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Users className="h-3.5 w-3.5 text-[#71717A]" />
                  {selectedTable.capacity} Kursi
                </span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <QrCode className="h-3.5 w-3.5 text-[#71717A]" />
                  {selectedTable.status} ({selectedTable.todayScans}x scan hari ini)
                </span>
              </div>

              <Link
                href={"/admin/meja" as Route}
                className="inline-flex items-center gap-1 font-medium whitespace-nowrap text-[#2563EB] hover:underline"
              >
                <span>Buka di Denah Meja</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Legend Bar (matching /admin/meja) */}
      <div className="border-specular-neutral flex flex-wrap items-center gap-4 rounded-[10px] bg-[#FAFAFA] px-3.5 py-2 text-[11.5px] font-medium text-[#52525B] tabular-nums">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#64748B]" />
          <span>Tersedia ({statusCounts.Tersedia})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
          <span>Terisi ({statusCounts.Terisi})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#F97316]" />
          <span>Billing ({statusCounts.Billing})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#A855F7]" />
          <span>Reserved ({statusCounts.Reserved})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#71717A]" />
          <span>Diblokir ({statusCounts.Diblokir})</span>
        </div>
      </div>
    </div>
  );
}
