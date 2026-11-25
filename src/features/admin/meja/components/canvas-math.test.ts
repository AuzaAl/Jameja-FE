import { describe, expect, it } from "vitest";
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  MAX_ZOOM,
  MIN_ZOOM,
  TABLE_HEIGHT,
  TABLE_WIDTH,
  clampPan,
  clampZoom,
  computeFitView,
  snapAndClampTablePos,
} from "./canvas-math";

describe("meja canvas-math", () => {
  it("clamps zoom between MIN_ZOOM and MAX_ZOOM", () => {
    expect(clampZoom(0.2)).toBe(MIN_ZOOM);
    expect(clampZoom(3.0)).toBe(MAX_ZOOM);
    expect(clampZoom(1.15)).toBe(1.15);
  });

  it("clamps pan horizontally and vertically within safe bounds", () => {
    const zoomedOut = clampPan(9999, -9999, 0.7, 1000, 600);
    expect(zoomedOut.x).toBeLessThan(200);
    expect(zoomedOut.y).toBeGreaterThan(-100);

    const zoomedIn = clampPan(-5000, -5000, 1.5, 900, 500);
    expect(zoomedIn.x).toBe(900 - CANVAS_WIDTH * 1.5 - 48);
    expect(zoomedIn.y).toBe(500 - CANVAS_HEIGHT * 1.5 - 48);
  });

  it("computes centered fit view", () => {
    const fit = computeFitView(1200, 700);
    expect(fit.zoom).toBe(1);
    expect(fit.x).toBe((1200 - CANVAS_WIDTH) / 2);
    expect(fit.y).toBe((700 - CANVAS_HEIGHT) / 2);
  });

  it("snaps table positions to 16px grid and clamps inside canvas", () => {
    expect(snapAndClampTablePos(23, 89)).toEqual({ x: 16, y: 96 });
    expect(snapAndClampTablePos(-50, -10)).toEqual({ x: 16, y: 64 });
    expect(snapAndClampTablePos(5000, 5000)).toEqual({
      x: CANVAS_WIDTH - TABLE_WIDTH - 16,
      y: CANVAS_HEIGHT - TABLE_HEIGHT - 64,
    });
  });
});
