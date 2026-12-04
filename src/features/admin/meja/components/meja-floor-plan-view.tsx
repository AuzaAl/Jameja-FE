"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { QrCode, Users, Move, Ban, Hand } from "lucide-react";
import type { AdminTableItem, TableArea, TableFloorStatus } from "../types";
import {
  CANVAS_WIDTH,
  GRID_SIZE,
  MAX_ZOOM,
  MIN_ZOOM,
  TABLE_HEIGHT,
  TABLE_WIDTH,
  ZOOM_STEP,
  clampPan,
  clampZoom,
  computeFitView,
  computeFloorLayout,
  snapAndClampTablePos,
} from "./canvas-math";

interface MejaFloorPlanViewProps {
  tables: AdminTableItem[];
  onSelectTableQr: (table: AdminTableItem) => void;
  onUpdateTablePosition: (tableId: string, x: number, y: number) => void;
  onUpdateTableCapacity: (tableId: string, capacity: number) => void;
  onToggleStatus: (tableId: string) => void;
}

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
    bodyBg: "#F4F4F5",
    codeColor: "#71717A",
    seatsColor: "#A1A1AA",
    badgeBg: "#E4E4E7",
    badgeColor: "#52525B",
    chairBg: "#E4E4E7",
    strokeTop: "#D4D4D8",
    chairStrokeTop: "rgba(212, 212, 216, 0.70)",
    chairStrokeBottom: "rgba(212, 212, 216, 0.10)",
  },
};

export function MejaFloorPlanView({
  tables,
  onSelectTableQr,
  onUpdateTablePosition,
  onUpdateTableCapacity,
  onToggleStatus,
}: MejaFloorPlanViewProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [viewportSize, setViewportSize] = useState({ width: 984, height: 520 });

  const [activeArea, setActiveArea] = useState<TableArea>("Semua");
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [isMoveMode, setIsMoveMode] = useState(false);
  const [isSeatsMenuOpen, setIsSeatsMenuOpen] = useState(false);

  // Canvas Pan & Zoom state
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const [draggingTableId, setDraggingTableId] = useState<string | null>(null);
  const [animateCamera, setAnimateCamera] = useState(false);

  const panStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    panX: number;
    panY: number;
  } | null>(null);
  const tableDragStartRef = useRef<{
    tableId: string;
    pointerX: number;
    pointerY: number;
    originX: number;
    originY: number;
  } | null>(null);

  // Measure viewport & fit canvas on initial mount
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    let initialized = false;
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect) return;
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      setViewportSize({ width: w, height: h });

      if (!initialized && w > 0 && h > 0) {
        initialized = true;
        const fit = computeFitView(w, h);
        setZoom(fit.zoom);
        setPan({ x: fit.x, y: fit.y });
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Spacebar pan shortcut (Figma-style)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" && !(e.target instanceof HTMLInputElement)) {
        setIsSpacePressed(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        setIsSpacePressed(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  const filteredTables = useMemo(() => {
    if (activeArea === "Semua") return tables;
    return tables.filter((t) => t.areaGroup === activeArea);
  }, [tables, activeArea]);

  const floorLayout = useMemo(
    () => computeFloorLayout(filteredTables, activeArea),
    [filteredTables, activeArea],
  );

  const selectedTable = selectedTableId
    ? (filteredTables.find((t) => t.id === selectedTableId) ?? null)
    : null;

  const areaCounts = useMemo(
    () => ({
      all: tables.length,
      lantai1: tables.filter((t) => t.areaGroup === "Lantai 1").length,
      lantai2: tables.filter((t) => t.areaGroup === "Lantai 2").length,
      terrace: tables.filter((t) => t.areaGroup === "Terrace").length,
    }),
    [tables],
  );

  const legendCounts = useMemo(() => {
    return filteredTables.reduce(
      (acc, t) => {
        if (t.status === "Nonaktif") acc.diblokir += 1;
        else if (t.floorStatus === "Tersedia") acc.tersedia += 1;
        else if (t.floorStatus === "Terisi") acc.terisi += 1;
        else if (t.floorStatus === "Billing") acc.billing += 1;
        else if (t.floorStatus === "Reserved") acc.reserved += 1;
        return acc;
      },
      { tersedia: 0, terisi: 0, billing: 0, reserved: 0, diblokir: 0 },
    );
  }, [filteredTables]);

  const totalSeats = useMemo(
    () => filteredTables.reduce((sum, t) => sum + t.capacity, 0),
    [filteredTables],
  );

  const handleFitView = useCallback(() => {
    setAnimateCamera(true);
    const fit = computeFitView(viewportSize.width, viewportSize.height, floorLayout.totalHeight);
    setZoom(fit.zoom);
    setPan({ x: fit.x, y: fit.y });
  }, [viewportSize.width, viewportSize.height, floorLayout.totalHeight]);

  const handleStepZoom = useCallback(
    (delta: number) => {
      setAnimateCamera(true);
      setZoom((prevZoom) => {
        const nextZoom = clampZoom(prevZoom + delta);
        const cx = viewportSize.width / 2;
        const cy = viewportSize.height / 2;
        setPan((prevPan) => {
          const ratio = nextZoom / prevZoom;
          const nextX = cx - (cx - prevPan.x) * ratio;
          const nextY = cy - (cy - prevPan.y) * ratio;
          return clampPan(
            nextX,
            nextY,
            nextZoom,
            viewportSize.width,
            viewportSize.height,
            floorLayout.totalHeight,
          );
        });
        return nextZoom;
      });
    },
    [viewportSize.width, viewportSize.height, floorLayout.totalHeight],
  );

  // Wheel: Ctrl/Cmd + Wheel = zoom-to-cursor; plain wheel = bounded pan
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    setAnimateCamera(false);

    if (e.ctrlKey || e.metaKey) {
      const rect = viewportRef.current?.getBoundingClientRect();
      if (!rect) return;
      const cursorX = e.clientX - rect.left;
      const cursorY = e.clientY - rect.top;
      const delta = e.deltaY < 0 ? 0.08 : -0.08;
      const nextZoom = clampZoom(zoom + delta);
      if (nextZoom === zoom) return;

      const ratio = nextZoom / zoom;
      const nextX = cursorX - (cursorX - pan.x) * ratio;
      const nextY = cursorY - (cursorY - pan.y) * ratio;
      setZoom(nextZoom);
      setPan(
        clampPan(
          nextX,
          nextY,
          nextZoom,
          viewportSize.width,
          viewportSize.height,
          floorLayout.totalHeight,
        ),
      );
      return;
    }

    setPan((prev) =>
      clampPan(
        prev.x - e.deltaX,
        prev.y - e.deltaY,
        zoom,
        viewportSize.width,
        viewportSize.height,
        floorLayout.totalHeight,
      ),
    );
  };

  const handleViewportPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const isMiddleMouse = e.button === 1;
    const isCanvasBackground =
      e.target === e.currentTarget || (e.target as HTMLElement).dataset.canvasBg === "true";

    if (!isMiddleMouse && !isSpacePressed && !isCanvasBackground) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    setAnimateCamera(false);
    setIsPanning(true);
    setIsSeatsMenuOpen(false);
    if (isCanvasBackground) {
      setSelectedTableId(null);
    }
    panStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handleViewportPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (tableDragStartRef.current) {
      const drag = tableDragStartRef.current;
      const dx = (e.clientX - drag.pointerX) / zoom;
      const dy = (e.clientY - drag.pointerY) / zoom;
      const nextPos = snapAndClampTablePos(drag.originX + dx, drag.originY + dy);
      onUpdateTablePosition(drag.tableId, nextPos.x, nextPos.y);
      return;
    }

    if (panStartRef.current) {
      const start = panStartRef.current;
      const nextX = start.panX + (e.clientX - start.pointerX);
      const nextY = start.panY + (e.clientY - start.pointerY);
      setPan(
        clampPan(
          nextX,
          nextY,
          zoom,
          viewportSize.width,
          viewportSize.height,
          floorLayout.totalHeight,
        ),
      );
    }
  };

  const handleViewportPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    panStartRef.current = null;
    tableDragStartRef.current = null;
    setIsPanning(false);
    setDraggingTableId(null);
  };

  const handleTablePointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    table: AdminTableItem,
  ) => {
    if (isSpacePressed || e.button === 1) return;
    e.stopPropagation();
    setSelectedTableId(table.id);
    setIsSeatsMenuOpen(false);

    if (isMoveMode) {
      viewportRef.current?.setPointerCapture(e.pointerId);
      setAnimateCamera(false);
      setDraggingTableId(table.id);
      tableDragStartRef.current = {
        tableId: table.id,
        pointerX: e.clientX,
        pointerY: e.clientY,
        originX: table.x,
        originY: table.y,
      };
    }
  };

  const handleTableKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, table: AdminTableItem) => {
    if (!isMoveMode) return;
    const step = e.shiftKey ? GRID_SIZE * 2 : GRID_SIZE;
    let dx = 0;
    let dy = 0;
    if (e.key === "ArrowLeft") dx = -step;
    else if (e.key === "ArrowRight") dx = step;
    else if (e.key === "ArrowUp") dy = -step;
    else if (e.key === "ArrowDown") dy = step;
    else return;

    e.preventDefault();
    const nextPos = snapAndClampTablePos(table.x + dx, table.y + dy);
    onUpdateTablePosition(table.id, nextPos.x, nextPos.y);
  };

  const areaPills: Array<{ key: TableArea; label: string }> = [
    { key: "Semua", label: `Semua (${areaCounts.all})` },
    { key: "Lantai 1", label: `Lantai 1 (${areaCounts.lantai1})` },
    { key: "Lantai 2", label: `Lantai 2 (${areaCounts.lantai2})` },
    { key: "Terrace", label: `Terrace (${areaCounts.terrace})` },
  ];

  const handleSelectArea = (nextArea: TableArea) => {
    setActiveArea(nextArea);
    setSelectedTableId(null);
    const nextTables =
      nextArea === "Semua" ? tables : tables.filter((t) => t.areaGroup === nextArea);
    const nextLayout = computeFloorLayout(nextTables, nextArea);
    setAnimateCamera(true);
    const fit = computeFitView(viewportSize.width, viewportSize.height, nextLayout.totalHeight);
    setZoom(fit.zoom);
    setPan({ x: fit.x, y: fit.y });
  };

  return (
    <div className="border-specular-neutral flex min-h-0 flex-1 flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs select-none">
      {/* Area Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E4E7] bg-white px-5 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {areaPills.map((pill) => {
            const isActive = activeArea === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => handleSelectArea(pill.key)}
                className={`flex h-[27px] cursor-pointer items-center justify-center rounded-full px-3 text-[12px] transition-all ${
                  isActive
                    ? "border-specular-status bg-[#EFF6FF] font-semibold text-[#2563EB] shadow-2xs [--specular-color:#2563EB]"
                    : "bg-[#F4F4F5] font-medium text-[#52525B] hover:bg-zinc-200/80"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        <div className="hidden items-center gap-2 text-[11.5px] text-[#71717A] sm:flex">
          <Hand className="size-3.5 text-zinc-400" />
          <span>Geser kanvas · Ctrl+Scroll zoom · Klik meja untuk atur</span>
        </div>
      </div>

      {/* Interactive Figma-like Canvas Viewport */}
      <div
        ref={viewportRef}
        onWheel={handleWheel}
        onPointerDown={handleViewportPointerDown}
        onPointerMove={handleViewportPointerMove}
        onPointerUp={handleViewportPointerUp}
        onPointerCancel={handleViewportPointerUp}
        data-canvas-bg="true"
        className={`relative min-h-[480px] flex-1 touch-none overflow-hidden bg-white dark:bg-zinc-950 ${
          isPanning || isSpacePressed ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {/* Top-Left Zone Summary Pill (HUD) */}
        <div className="border-specular-neutral pointer-events-none absolute top-3.5 left-3.5 z-20 flex h-[32px] items-center gap-2 rounded-[8px] bg-white/95 px-3 shadow-2xs backdrop-blur-xs">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#2563EB]" />
          <span className="text-[12px] font-semibold text-[#09090B]">
            {activeArea === "Semua" ? "Seluruh Area" : activeArea} ({filteredTables.length} Meja
            &middot; {totalSeats} Kursi)
          </span>
          {isMoveMode && (
            <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10.5px] font-semibold text-[#2563EB]">
              Mode Pindah Aktif
            </span>
          )}
        </div>

        {/* World Transform Layer */}
        <motion.div
          data-canvas-bg="true"
          animate={{ x: pan.x, y: pan.y, scale: zoom }}
          transition={
            animateCamera ? { duration: 0.22, ease: [0.22, 1, 0.36, 1] } : { duration: 0 }
          }
          style={{
            width: CANVAS_WIDTH,
            height: floorLayout.totalHeight,
            transformOrigin: "0 0",
          }}
          className="relative"
        >
          {/* Full-bleed flat grid layer synced to world pan/zoom without card chrome */}
          <div
            aria-hidden="true"
            className="canvas-flat-grid pointer-events-none absolute"
            style={{
              left: -3600,
              top: -3600,
              width: CANVAS_WIDTH + 7200,
              height: floorLayout.totalHeight + 7200,
            }}
          />

          {/* Stacked floor zone dividers & labels in "Semua" overview mode */}
          {floorLayout.bands.map((band, index) => (
            <div
              key={band.area}
              data-canvas-bg="true"
              className="pointer-events-none absolute right-4 left-4"
              style={{ top: band.top + 8 }}
            >
              {index > 0 && <div className="mb-2 border-t border-dashed border-[#D4D4D8]" />}
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#52525B] shadow-2xs">
                <span>{band.area}</span>
                <span className="font-normal text-[#71717A]">· {band.count} meja</span>
              </span>
            </div>
          ))}

          {/* Floating Admin Action Bar */}
          <AnimatePresence>
            {selectedTable && (
              <motion.div
                key={selectedTable.id}
                initial={{ opacity: 0, y: 6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.96 }}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                onPointerDown={(e) => e.stopPropagation()}
                className="border-specular-neutral absolute z-30 flex h-[36px] items-center gap-1 rounded-[10px] bg-white px-1.5 shadow-[0_4px_14px_rgba(9,9,11,0.12)]"
                style={{
                  left: `${Math.min(CANVAS_WIDTH - 360, Math.max(16, selectedTable.x - 110))}px`,
                  top: `${Math.max(12, selectedTable.y + (floorLayout.offsetByArea[selectedTable.areaGroup] ?? 0) - 48)}px`,
                }}
              >
                <button
                  type="button"
                  onClick={() => onSelectTableQr(selectedTable)}
                  className="group flex h-[28px] cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-[12px] font-medium text-[#09090B] transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                >
                  <QrCode className="h-3.5 w-3.5 text-[#09090B] transition-colors group-hover:text-[#1D4ED8]" />
                  <span>Kelola QR</span>
                </button>

                {/* Inline Capacity Picker */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsSeatsMenuOpen((prev) => !prev)}
                    className="group flex h-[28px] cursor-pointer items-center gap-1.5 rounded-[8px] px-2 text-[12px] font-medium text-[#09090B] transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                  >
                    <Users className="h-3.5 w-3.5 text-[#09090B] transition-colors group-hover:text-[#1D4ED8]" />
                    <span>{selectedTable.capacity} Kursi</span>
                  </button>

                  {isSeatsMenuOpen && (
                    <div className="border-specular-neutral absolute top-full left-0 z-40 mt-1.5 flex items-center gap-1 rounded-[10px] bg-white p-1 shadow-lg">
                      {[2, 4, 6, 8].map((seatCount) => (
                        <button
                          key={seatCount}
                          type="button"
                          onClick={() => {
                            onUpdateTableCapacity(selectedTable.id, seatCount);
                            setIsSeatsMenuOpen(false);
                          }}
                          className={`h-7 cursor-pointer rounded-[6px] px-2 text-xs font-medium transition-colors ${
                            selectedTable.capacity === seatCount
                              ? "bg-[#18181B] text-white"
                              : "text-zinc-700 hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                          }`}
                        >
                          {seatCount}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setIsMoveMode((prev) => !prev)}
                  className={`flex h-[28px] cursor-pointer items-center gap-1.5 rounded-[8px] px-2 text-[12px] font-medium transition-colors ${
                    isMoveMode
                      ? "bg-[#18181B] text-white"
                      : "text-[#09090B] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                  }`}
                >
                  <Move className="h-3.5 w-3.5" />
                  <span>Pindah</span>
                </button>

                <div className="mx-0.5 h-[18px] w-[1px] bg-[#E4E4E7]" />

                <button
                  type="button"
                  onClick={() => onToggleStatus(selectedTable.id)}
                  className="flex h-[28px] cursor-pointer items-center gap-1.5 rounded-[8px] px-2 text-[12px] font-medium text-[#B91C1C] transition-colors hover:bg-red-50"
                >
                  <Ban className="h-3.5 w-3.5 text-[#B91C1C]" />
                  <span>{selectedTable.status === "Nonaktif" ? "Buka" : "Blokir"}</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Render Filtered Tables */}
          {filteredTables.map((table) => {
            const isSelected = selectedTable?.id === table.id;
            const isBlocked = table.status === "Nonaktif";
            const isDragging = draggingTableId === table.id;
            const visualStatus: VisualFloorStatus = isBlocked ? "Diblokir" : table.floorStatus;
            const theme = STATUS_THEMES[visualStatus];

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
                aria-label={`${table.name}, ${table.capacity} kursi, status ${visualStatus}`}
                onPointerDown={(e) => handleTablePointerDown(e, table)}
                onKeyDown={(e) => handleTableKeyDown(e, table)}
                initial={false}
                whileHover={{ scale: isDragging ? 1.04 : 1.02 }}
                whileTap={{ scale: 0.98 }}
                animate={{
                  left: table.x,
                  top: table.y + (floorLayout.offsetByArea[table.areaGroup] ?? 0),
                  scale: isDragging ? 1.04 : 1,
                }}
                transition={
                  isDragging ? { duration: 0 } : { type: "spring", stiffness: 450, damping: 34 }
                }
                className={`absolute focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                  isMoveMode ? "cursor-move" : "cursor-pointer"
                } ${isDragging ? "z-30" : isSelected ? "z-20" : "z-10"}`}
                style={{
                  width: TABLE_WIDTH,
                  height: TABLE_HEIGHT,
                }}
              >
                {/* Selection Enclosure */}
                {isSelected && (
                  <motion.div
                    layoutId={isMoveMode || isDragging ? undefined : "floor-table-selection"}
                    layoutDependency={selectedTableId}
                    transition={{ type: "spring", stiffness: 450, damping: 34 }}
                    className="pointer-events-none absolute -inset-2 z-10 rounded-[16px] border-2 border-dashed border-[#2563EB]"
                    style={{ backgroundColor: "rgba(37, 99, 235, 0.04)" }}
                  >
                    <span className="absolute -top-[4px] -left-[4px] h-[7px] w-[7px] rounded-[2px] border border-[#2563EB] bg-white" />
                    <span className="absolute -top-[4px] -right-[4px] h-[7px] w-[7px] rounded-[2px] border border-[#2563EB] bg-white" />
                    <span className="absolute -bottom-[4px] -left-[4px] h-[7px] w-[7px] rounded-[2px] border border-[#2563EB] bg-white" />
                    <span className="absolute -right-[4px] -bottom-[4px] h-[7px] w-[7px] rounded-[2px] border border-[#2563EB] bg-white" />
                  </motion.div>
                )}

                <div className="relative flex h-full w-full items-center justify-center">
                  {/* Chairs Top */}
                  {(table.capacity === 2 || table.capacity === 4) && (
                    <div
                      className="absolute top-0 left-1/2 h-[6px] w-[32px] -translate-x-1/2 rounded-[4px]"
                      style={chairGradientStyle}
                    />
                  )}
                  {table.capacity === 6 && (
                    <div className="absolute top-0 left-1/2 flex -translate-x-1/2 items-center gap-2">
                      <div className="h-[6px] w-[24px] rounded-[4px]" style={chairGradientStyle} />
                      <div className="h-[6px] w-[24px] rounded-[4px]" style={chairGradientStyle} />
                    </div>
                  )}
                  {table.capacity >= 8 && (
                    <div className="absolute top-0 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
                      <div className="h-[6px] w-[20px] rounded-[4px]" style={chairGradientStyle} />
                      <div className="h-[6px] w-[20px] rounded-[4px]" style={chairGradientStyle} />
                      <div className="h-[6px] w-[20px] rounded-[4px]" style={chairGradientStyle} />
                    </div>
                  )}

                  {/* Chairs Bottom */}
                  {(table.capacity === 2 || table.capacity === 4) && (
                    <div
                      className="absolute bottom-0 left-1/2 h-[6px] w-[32px] -translate-x-1/2 rounded-[4px]"
                      style={chairGradientStyle}
                    />
                  )}
                  {table.capacity === 6 && (
                    <div className="absolute bottom-0 left-1/2 flex -translate-x-1/2 items-center gap-2">
                      <div className="h-[6px] w-[24px] rounded-[4px]" style={chairGradientStyle} />
                      <div className="h-[6px] w-[24px] rounded-[4px]" style={chairGradientStyle} />
                    </div>
                  )}
                  {table.capacity >= 8 && (
                    <div className="absolute bottom-0 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
                      <div className="h-[6px] w-[20px] rounded-[4px]" style={chairGradientStyle} />
                      <div className="h-[6px] w-[20px] rounded-[4px]" style={chairGradientStyle} />
                      <div className="h-[6px] w-[20px] rounded-[4px]" style={chairGradientStyle} />
                    </div>
                  )}

                  {/* Chairs Left & Right */}
                  {table.capacity >= 4 && (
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

                  {/* Table Body */}
                  <div
                    className={`border-specular-status flex h-[80px] w-[96px] flex-col items-center justify-between rounded-[14px] p-2 transition-shadow ${
                      isDragging ? "shadow-lg" : "shadow-2xs"
                    }`}
                    style={
                      {
                        backgroundColor: theme.bodyBg,
                        "--specular-color": theme.strokeTop,
                      } as React.CSSProperties
                    }
                  >
                    <span
                      className="pt-0.5 text-[14px] leading-none font-semibold"
                      style={{ color: theme.codeColor }}
                    >
                      {table.code}
                    </span>
                    <span
                      className="text-[12px] leading-none font-normal"
                      style={{ color: theme.seatsColor }}
                    >
                      {table.capacity} Kursi
                    </span>
                    <div
                      className="flex h-[20px] items-center justify-center rounded-full px-2.5 text-[11.5px] font-semibold"
                      style={{ backgroundColor: theme.badgeBg, color: theme.badgeColor }}
                    >
                      {visualStatus}
                    </div>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </motion.div>

        {/* Bottom-Left HUD: Dynamic Status Legend */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="border-specular-neutral absolute bottom-3.5 left-3.5 z-20 flex flex-wrap items-center gap-3 rounded-[10px] bg-white/95 px-3.5 py-2 shadow-2xs backdrop-blur-xs"
        >
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#64748B]" />
            <span className="text-[12px] font-medium text-[#09090B]">
              Tersedia ({legendCounts.tersedia})
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#D97706]" />
            <span className="text-[12px] font-medium text-[#09090B]">
              Terisi ({legendCounts.terisi})
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#EA580C]" />
            <span className="text-[12px] font-medium text-[#09090B]">
              Billing ({legendCounts.billing})
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#7C3AED]" />
            <span className="text-[12px] font-medium text-[#09090B]">
              Reserved ({legendCounts.reserved})
            </span>
          </div>
          {legendCounts.diblokir > 0 && (
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#A1A1AA]" />
              <span className="text-[12px] font-medium text-[#09090B]">
                Diblokir ({legendCounts.diblokir})
              </span>
            </div>
          )}
        </div>

        {/* Bottom-Right HUD: Bounded Zoom Controls */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="border-specular-neutral absolute right-3.5 bottom-3.5 z-20 flex h-[36px] items-center gap-2 rounded-[10px] bg-white/95 px-3 shadow-2xs backdrop-blur-xs"
        >
          <button
            type="button"
            onClick={() => handleStepZoom(-ZOOM_STEP)}
            disabled={zoom <= MIN_ZOOM}
            className="cursor-pointer px-1 text-[14px] font-medium text-[#475569] transition-colors hover:text-[#09090B] disabled:cursor-not-allowed disabled:opacity-40"
            title="Zoom Out (Min 65%)"
            aria-label="Zoom Out"
          >
            −
          </button>
          <span className="min-w-[40px] text-center text-[12px] font-semibold text-[#09090B] tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => handleStepZoom(ZOOM_STEP)}
            disabled={zoom >= MAX_ZOOM}
            className="cursor-pointer px-1 text-[14px] font-medium text-[#475569] transition-colors hover:text-[#09090B] disabled:cursor-not-allowed disabled:opacity-40"
            title="Zoom In (Max 160%)"
            aria-label="Zoom In"
          >
            +
          </button>
          <div className="h-[16px] w-[1px] bg-[#E4E4E7]" />
          <button
            type="button"
            onClick={handleFitView}
            className="cursor-pointer text-[12px] font-semibold text-[#2563EB] transition-all hover:underline"
          >
            Fit
          </button>
        </div>
      </div>
    </div>
  );
}
