export const CANVAS_WIDTH = 1120;
export const CANVAS_HEIGHT = 600;
export const FLOOR_BAND_GAP = 24;
export const FLOOR_BAND_ORDER = ["Lantai 1", "Lantai 2", "Terrace"] as const;
export const TABLE_WIDTH = 116;
export const TABLE_HEIGHT = 100;
export const GRID_SIZE = 16;

export interface FloorBand {
  area: string;
  top: number;
  height: number;
  count: number;
}

export interface FloorLayoutResult {
  bands: FloorBand[];
  offsetByArea: Record<string, number>;
  totalHeight: number;
}

/**
 * Stack tables by floor zone vertically in "Semua" overview mode so tables across
 * different floors never overlap, while preserving each floor's local coordinates.
 */
export function computeFloorLayout(
  tables: ReadonlyArray<{ areaGroup: string; y: number }>,
  activeArea: string,
): FloorLayoutResult {
  if (activeArea !== "Semua") {
    return {
      bands: [],
      offsetByArea: { [activeArea]: 0 },
      totalHeight: CANVAS_HEIGHT,
    };
  }

  const grouped = new Map<string, number[]>();
  for (const table of tables) {
    const list = grouped.get(table.areaGroup);
    if (list) list.push(table.y);
    else grouped.set(table.areaGroup, [table.y]);
  }

  if (grouped.size === 0) {
    return { bands: [], offsetByArea: {}, totalHeight: CANVAS_HEIGHT };
  }

  const orderedAreas = [
    ...FLOOR_BAND_ORDER.filter((area) => grouped.has(area)),
    ...Array.from(grouped.keys()).filter(
      (area) => !(FLOOR_BAND_ORDER as readonly string[]).includes(area),
    ),
  ];

  const bands: FloorBand[] = [];
  const offsetByArea: Record<string, number> = {};
  let cursorTop = 0;

  for (const area of orderedAreas) {
    const ys = grouped.get(area) ?? [];
    const maxBottom = ys.reduce((max, y) => Math.max(max, y + TABLE_HEIGHT), 0);
    const bandHeight = Math.min(CANVAS_HEIGHT, Math.max(256, maxBottom + 56));
    bands.push({ area, top: cursorTop, height: bandHeight, count: ys.length });
    offsetByArea[area] = cursorTop;
    cursorTop += bandHeight + FLOOR_BAND_GAP;
  }

  const totalHeight = Math.max(CANVAS_HEIGHT, cursorTop - FLOOR_BAND_GAP);
  return { bands, offsetByArea, totalHeight };
}

export const MIN_ZOOM = 0.65;
export const MAX_ZOOM = 1.6;
export const ZOOM_STEP = 0.15;

export function clampZoom(zoom: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(zoom.toFixed(2))));
}

/**
 * Clamp pan coordinates so the canvas can be explored comfortably across all edges
 * without ever drifting completely out of the viewport.
 */
export function clampPan(
  panX: number,
  panY: number,
  zoom: number,
  viewportW: number,
  viewportH: number,
  canvasHeight: number = CANVAS_HEIGHT,
): { x: number; y: number } {
  const scaledW = CANVAS_WIDTH * zoom;
  const scaledH = canvasHeight * zoom;
  const edgePadding = 48;

  let minX: number;
  let maxX: number;
  if (scaledW <= viewportW) {
    const centeredX = (viewportW - scaledW) / 2;
    minX = centeredX - edgePadding;
    maxX = centeredX + edgePadding;
  } else {
    minX = viewportW - scaledW - edgePadding;
    maxX = edgePadding;
  }

  let minY: number;
  let maxY: number;
  if (scaledH <= viewportH) {
    const centeredY = (viewportH - scaledH) / 2;
    minY = centeredY - edgePadding;
    maxY = centeredY + edgePadding;
  } else {
    minY = viewportH - scaledH - edgePadding;
    maxY = edgePadding;
  }

  return {
    x: Math.min(maxX, Math.max(minX, panX)),
    y: Math.min(maxY, Math.max(minY, panY)),
  };
}

/**
 * Compute optimal zoom & centered pan so the entire floor plan fits inside the viewport.
 */
export function computeFitView(
  viewportW: number,
  viewportH: number,
  canvasHeight: number = CANVAS_HEIGHT,
): { zoom: number; x: number; y: number } {
  if (viewportW <= 0 || viewportH <= 0) {
    return { zoom: 1, x: 0, y: 0 };
  }
  const padding = 32;
  const rawZoom = Math.min(
    (viewportW - padding) / CANVAS_WIDTH,
    (viewportH - padding) / canvasHeight,
  );
  const zoom = clampZoom(Math.min(1, rawZoom));
  const scaledH = canvasHeight * zoom;
  const x = (viewportW - CANVAS_WIDTH * zoom) / 2;
  const y = scaledH > viewportH ? 16 : (viewportH - scaledH) / 2;
  return { zoom, x, y };
}

/**
 * Snap a table coordinate to the 16px grid and keep it inside safe canvas bounds.
 */
export function snapAndClampTablePos(x: number, y: number): { x: number; y: number } {
  const snappedX = Math.round(x / GRID_SIZE) * GRID_SIZE;
  const snappedY = Math.round(y / GRID_SIZE) * GRID_SIZE;
  return {
    x: Math.min(CANVAS_WIDTH - TABLE_WIDTH - 16, Math.max(16, snappedX)),
    y: Math.min(CANVAS_HEIGHT - TABLE_HEIGHT - 64, Math.max(64, snappedY)),
  };
}
