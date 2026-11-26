"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { Lock } from "lucide-react";
import type { FloorTable, FloorZone, TableStatus } from "../types";
import { TableVisualNode } from "./table-visual-node";
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  MAX_ZOOM,
  TABLE_HEIGHT,
  TABLE_WIDTH,
  ZOOM_STEP,
  clampPan,
  computeFitView,
} from "@/features/admin/meja/components/canvas-math";

const MIN_POS_ZOOM = 0.45;

function clampPosZoom(zoom: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_POS_ZOOM, Number(zoom.toFixed(2))));
}

function computePosFitView(viewportW: number, viewportH: number) {
  if (viewportW <= 0 || viewportH <= 0) return computeFitView(viewportW, viewportH);
  const padding = 32;
  const rawZoom = Math.min(
    (viewportW - padding) / CANVAS_WIDTH,
    (viewportH - padding) / CANVAS_HEIGHT,
  );
  const zoom = clampPosZoom(Math.min(1, rawZoom));
  const x = (viewportW - CANVAS_WIDTH * zoom) / 2;
  const y = (viewportH - CANVAS_HEIGHT * zoom) / 2;
  return { zoom, x, y };
}

const FLOOR_ORDER: Record<FloorZone, number> = {
  "1st Floor": 0,
  "2nd Floor": 1,
  Rooftop: 2,
};

const STATUS_FILTER_META: Array<{
  status: TableStatus;
  label: string;
  dotColor: string;
}> = [
  { status: "AVAILABLE", label: "Tersedia", dotColor: "#64748B" },
  { status: "OCCUPIED", label: "Terisi", dotColor: "#D97706" },
  { status: "BILLED", label: "Billing", dotColor: "#EA580C" },
  { status: "CALLING", label: "Calling", dotColor: "#F43F5E" },
  { status: "RESERVED", label: "Reserved", dotColor: "#7C3AED" },
  { status: "DIRTY", label: "Dirty", dotColor: "#A1887F" },
  { status: "BLOCKED", label: "Diblokir", dotColor: "#A1A1AA" },
];

interface FloorPlanCanvasProps {
  activeFloor: FloorZone;
  tables: FloorTable[];
  selectedTableId: string | null;
  onSelectTable: (table: FloorTable) => void;
  onClearSelection?: () => void;
  searchQuery: string;
  isWaiterMode?: boolean;
}

export function FloorPlanCanvas({
  activeFloor,
  tables,
  selectedTableId,
  onSelectTable,
  onClearSelection,
  searchQuery,
  isWaiterMode = true,
}: FloorPlanCanvasProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [viewportSize, setViewportSize] = useState({ width: 920, height: 560 });

  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const [animateCamera, setAnimateCamera] = useState(false);
  const [statusFilter, setStatusFilter] = useState<TableStatus | null>(null);

  // Track floor transition direction so morphing feels spatial (left <-> right)
  const prevFloorRef = useRef<FloorZone>(activeFloor);
  const hasCustomCameraRef = useRef<boolean>(false);
  const [floorDirection, setFloorDirection] = useState<number>(1);

  const panStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    panX: number;
    panY: number;
  } | null>(null);

  const currentFloorTables = useMemo(
    () => tables.filter((t) => t.zone === activeFloor),
    [tables, activeFloor],
  );

  const totalSeats = useMemo(
    () => currentFloorTables.reduce((sum, t) => sum + t.capacity, 0),
    [currentFloorTables],
  );

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const t of currentFloorTables) {
      counts[t.status] = (counts[t.status] || 0) + 1;
    }
    return counts;
  }, [currentFloorTables]);

  const sectionLabel =
    activeFloor === "1st Floor"
      ? "1st Floor · Main dining"
      : activeFloor === "2nd Floor"
        ? "2nd Floor · Outdoor garden"
        : "Rooftop · VIP lounge";

  // ResizeObserver: fit view on initial mount, clamp gently as sidebars reveal/hide
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    let initialized = false;
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect) return;
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      if (w <= 0 || h <= 0) return;

      setViewportSize({ width: w, height: h });

      if (!initialized) {
        initialized = true;
        const fit = computePosFitView(w, h);
        setZoom(fit.zoom);
        setPan({ x: fit.x, y: fit.y });
      } else if (!hasCustomCameraRef.current) {
        // Track drawer/sidebar width reveal 1:1 so tables never hide under the sliding drawer
        setAnimateCamera(false);
        const fit = computePosFitView(w, h);
        setZoom(fit.zoom);
        setPan({ x: fit.x, y: fit.y });
      } else {
        setAnimateCamera(false);
        setZoom((currentZoom) => {
          setPan((prevPan) => clampPan(prevPan.x, prevPan.y, currentZoom, w, h));
          return currentZoom;
        });
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Smoothly auto-fit camera and record slide direction when switching floors
  useEffect(() => {
    if (prevFloorRef.current !== activeFloor) {
      const dir = FLOOR_ORDER[activeFloor] >= FLOOR_ORDER[prevFloorRef.current] ? 1 : -1;
      setFloorDirection(dir);
      prevFloorRef.current = activeFloor;
      hasCustomCameraRef.current = false;
      setStatusFilter(null);
      setAnimateCamera(true);
      const fit = computePosFitView(viewportSize.width, viewportSize.height);
      setZoom(fit.zoom);
      setPan({ x: fit.x, y: fit.y });
    }
  }, [activeFloor, viewportSize.width, viewportSize.height]);

  // Spacebar pan shortcut (identical to Admin Canvas)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (e.code === "Space" && tag !== "INPUT" && tag !== "TEXTAREA") {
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

  const handleFitView = useCallback(() => {
    hasCustomCameraRef.current = false;
    setAnimateCamera(true);
    const fit = computePosFitView(viewportSize.width, viewportSize.height);
    setZoom(fit.zoom);
    setPan({ x: fit.x, y: fit.y });
  }, [viewportSize.width, viewportSize.height]);

  const handleStepZoom = useCallback(
    (delta: number) => {
      hasCustomCameraRef.current = true;
      setAnimateCamera(true);
      setZoom((prevZoom) => {
        const nextZoom = clampPosZoom(prevZoom + delta);
        const cx = viewportSize.width / 2;
        const cy = viewportSize.height / 2;
        setPan((prevPan) => {
          const ratio = nextZoom / prevZoom;
          const nextX = cx - (cx - prevPan.x) * ratio;
          const nextY = cy - (cy - prevPan.y) * ratio;
          return clampPan(nextX, nextY, nextZoom, viewportSize.width, viewportSize.height);
        });
        return nextZoom;
      });
    },
    [viewportSize.width, viewportSize.height],
  );

  // Wheel: Ctrl/Cmd + Wheel = zoom-to-cursor; plain wheel = bounded pan
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    hasCustomCameraRef.current = true;
    setAnimateCamera(false);

    if (e.ctrlKey || e.metaKey) {
      const rect = viewportRef.current?.getBoundingClientRect();
      if (!rect) return;
      const cursorX = e.clientX - rect.left;
      const cursorY = e.clientY - rect.top;
      const delta = e.deltaY < 0 ? 0.08 : -0.08;
      const nextZoom = clampPosZoom(zoom + delta);
      if (nextZoom === zoom) return;

      const ratio = nextZoom / zoom;
      const nextX = cursorX - (cursorX - pan.x) * ratio;
      const nextY = cursorY - (cursorY - pan.y) * ratio;
      setZoom(nextZoom);
      setPan(clampPan(nextX, nextY, nextZoom, viewportSize.width, viewportSize.height));
      return;
    }

    setPan((prev) =>
      clampPan(prev.x - e.deltaX, prev.y - e.deltaY, zoom, viewportSize.width, viewportSize.height),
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
    if (isCanvasBackground && onClearSelection && selectedTableId) {
      onClearSelection();
    }
    panStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handleViewportPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!panStartRef.current) return;
    const start = panStartRef.current;
    const dx = e.clientX - start.pointerX;
    const dy = e.clientY - start.pointerY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      hasCustomCameraRef.current = true;
    }
    const nextX = start.panX + dx;
    const nextY = start.panY + dy;
    setPan(clampPan(nextX, nextY, zoom, viewportSize.width, viewportSize.height));
  };

  const handleViewportPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    panStartRef.current = null;
    setIsPanning(false);
  };

  return (
    <div className="border-specular-neutral relative mx-[23px] mt-1 mb-[20px] flex min-w-0 flex-1 flex-col overflow-hidden rounded-[16px] bg-white select-none dark:bg-zinc-950">
      {/* Interactive Figma-like Bounded Canvas Viewport */}
      <div
        ref={viewportRef}
        onWheel={handleWheel}
        onPointerDown={handleViewportPointerDown}
        onPointerMove={handleViewportPointerMove}
        onPointerUp={handleViewportPointerUp}
        onPointerCancel={handleViewportPointerUp}
        data-canvas-bg="true"
        className={`relative flex-1 touch-none overflow-hidden bg-white dark:bg-zinc-950 ${
          isPanning || isSpacePressed ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {/* Top-Left HUD: Zone Summary + Waiter/Operational Lock Indicator */}
        <div className="border-specular-neutral pointer-events-none absolute top-3.5 left-3.5 z-20 flex h-[32px] items-center gap-2 rounded-[8px] bg-white/95 px-3 shadow-2xs dark:bg-card">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#2563EB]" />
          <span className="text-xs font-semibold text-[#09090B] tabular-nums dark:text-zinc-100">
            {sectionLabel} ({currentFloorTables.length} Meja · {totalSeats} Kursi)
          </span>
          {isWaiterMode && (
            <span className="inline-flex items-center gap-1 rounded-[6px] bg-[#F4F4F5] px-2 py-0.5 text-[11px] font-medium text-[#4D4D57] dark:bg-zinc-800 dark:text-zinc-300">
              <Lock className="size-2.5 text-[#71717A]" />
              <span>Tata Letak Terkunci</span>
            </span>
          )}
        </div>

        {/* World Transform Layer (matches Admin Canvas 1120x600 coordinate space) */}
        <motion.div
          data-canvas-bg="true"
          animate={{ x: pan.x, y: pan.y, scale: zoom }}
          transition={
            animateCamera ? { duration: 0.24, ease: [0.22, 1, 0.36, 1] } : { duration: 0 }
          }
          style={{
            width: CANVAS_WIDTH,
            height: CANVAS_HEIGHT,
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
              height: CANVAS_HEIGHT + 7200,
            }}
          />
          {/* Animated Floor Content Morph Layer (Read-only layout positions for Waiter / POS) */}
          <LayoutGroup id="pos-floor-nodes">
            <AnimatePresence mode="wait" custom={floorDirection} initial={false}>
              <motion.div
                key={activeFloor}
                data-canvas-bg="true"
                custom={floorDirection}
                initial={{ opacity: 0, x: 24 * floorDirection, scale: 0.985 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -24 * floorDirection, scale: 0.985 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-full w-full"
              >
                {currentFloorTables.map((table) => {
                  const isSelected = selectedTableId === table.id;
                  const matchesSearch =
                    searchQuery.trim().length > 0 &&
                    (table.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      table.section.toLowerCase().includes(searchQuery.toLowerCase()));
                  const matchesStatus = statusFilter === null || table.status === statusFilter;
                  const isDimmed =
                    (searchQuery.trim().length > 0 && !matchesSearch) || !matchesStatus;

                  return (
                    <motion.div
                      key={table.id}
                      initial={false}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: "spring", stiffness: 450, damping: 34 }}
                      style={{
                        left: table.x,
                        top: table.y,
                        width: TABLE_WIDTH,
                        height: TABLE_HEIGHT,
                      }}
                      className={`absolute flex items-center justify-center ${
                        isSelected ? "z-20" : matchesSearch ? "z-15" : "z-10"
                      }`}
                    >
                      {/* Admin-style Figma Blue Selection Enclosure (Waiter/POS selection focus) */}
                      {isSelected && (
                        <motion.div
                          layoutId="pos-floor-table-selection"
                          layoutDependency={selectedTableId}
                          transition={{ type: "spring", stiffness: 440, damping: 34 }}
                          className="pointer-events-none absolute -inset-1.5 z-10 rounded-[16px] border-2 border-dashed border-[#2563EB]"
                          style={{ backgroundColor: "rgba(37, 99, 235, 0.04)" }}
                        >
                          <span className="absolute -top-[4px] -left-[4px] h-[7px] w-[7px] rounded-[2px] border border-[#2563EB] bg-white" />
                          <span className="absolute -top-[4px] -right-[4px] h-[7px] w-[7px] rounded-[2px] border border-[#2563EB] bg-white" />
                          <span className="absolute -bottom-[4px] -left-[4px] h-[7px] w-[7px] rounded-[2px] border border-[#2563EB] bg-white" />
                          <span className="absolute -right-[4px] -bottom-[4px] h-[7px] w-[7px] rounded-[2px] border border-[#2563EB] bg-white" />
                        </motion.div>
                      )}

                      <TableVisualNode
                        table={table}
                        isSelected={isSelected}
                        isHighlighted={matchesSearch}
                        isDimmed={isDimmed}
                        onSelect={onSelectTable}
                      />
                    </motion.div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </LayoutGroup>
        </motion.div>

        {/* Bottom HUD Row: Status Filter Pill Bar (Left) + Bounded Zoom Controls (Right) */}
        <div className="pointer-events-none absolute inset-x-3.5 bottom-3.5 z-20 flex items-center justify-between gap-2.5">
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="border-specular-neutral pointer-events-auto flex h-[36px] min-w-0 [scrollbar-width:none] flex-nowrap items-center gap-0.5 overflow-x-auto rounded-[10px] bg-white/95 px-2 shadow-2xs dark:bg-card [&::-webkit-scrollbar]:hidden"
          >
            {STATUS_FILTER_META.map((item) => {
              const count = statusCounts[item.status] || 0;
              if (count === 0) return null;
              const isActiveFilter = statusFilter === item.status;
              return (
                <button
                  key={item.status}
                  type="button"
                  onClick={() =>
                    setStatusFilter((prev) => (prev === item.status ? null : item.status))
                  }
                  aria-pressed={isActiveFilter}
                  className={`inline-flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-[7px] px-1.5 text-[11px] font-medium whitespace-nowrap transition-colors ${
                    isActiveFilter
                      ? "bg-[#EFF6FF] font-semibold text-[#1E40AF] ring-1 ring-[#2563EB]/30"
                      : "text-[#09090B] hover:bg-[#F4F4F5] dark:text-zinc-200 dark:hover:bg-zinc-800"
                  }`}
                >
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.dotColor }}
                  />
                  <span className="tabular-nums">
                    {item.label} ({count})
                  </span>
                </button>
              );
            })}
          </div>

          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="border-specular-neutral pointer-events-auto flex h-[36px] shrink-0 items-center gap-2 rounded-[10px] bg-white/95 px-3 shadow-2xs dark:bg-card"
          >
            <button
              type="button"
              onClick={() => handleStepZoom(-ZOOM_STEP)}
              disabled={zoom <= MIN_POS_ZOOM}
              className="cursor-pointer px-1 text-sm font-medium text-[#475569] transition-colors hover:text-[#09090B] disabled:cursor-not-allowed disabled:opacity-40"
              title="Zoom Out (Min 45%)"
              aria-label="Zoom Out"
            >
              −
            </button>
            <span className="min-w-[40px] text-center text-xs font-semibold text-[#09090B] tabular-nums dark:text-zinc-100">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => handleStepZoom(ZOOM_STEP)}
              disabled={zoom >= MAX_ZOOM}
              className="cursor-pointer px-1 text-sm font-medium text-[#475569] transition-colors hover:text-[#09090B] disabled:cursor-not-allowed disabled:opacity-40"
              title="Zoom In (Max 160%)"
              aria-label="Zoom In"
            >
              +
            </button>
            <div className="h-[16px] w-[1px] bg-[#E4E4E7] dark:bg-zinc-800" />
            <button
              type="button"
              onClick={handleFitView}
              className="cursor-pointer text-xs font-semibold text-[#2563EB] transition-colors hover:underline"
            >
              Fit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
