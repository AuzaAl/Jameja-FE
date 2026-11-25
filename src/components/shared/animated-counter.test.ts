import { describe, expect, it } from "vitest";
import { formatMetricNumber, parseMetricValue } from "./animated-counter";

describe("parseMetricValue & formatMetricNumber", () => {
  it("parses and formats USD currency with 2 decimals", () => {
    const parsed = parseMetricValue("$342,323.44");
    expect(parsed).not.toBeNull();
    expect(parsed?.target).toBe(342323.44);
    expect(formatMetricNumber(0, parsed!)).toBe("$0.00");
    expect(formatMetricNumber(parsed!.target, parsed!)).toBe("$342,323.44");
  });

  it("parses and formats Rupiah currency with dot thousand separators", () => {
    const parsed = parseMetricValue("Rp 84.520.000");
    expect(parsed).not.toBeNull();
    expect(parsed?.target).toBe(84520000);
    expect(formatMetricNumber(0, parsed!)).toBe("Rp 0");
    expect(formatMetricNumber(parsed!.target, parsed!)).toBe("Rp 84.520.000");
  });

  it("parses and formats plain grouped integers", () => {
    const parsed = parseMetricValue("1.482");
    expect(parsed).not.toBeNull();
    expect(parsed?.target).toBe(1482);
    expect(formatMetricNumber(0, parsed!)).toBe("0");
    expect(formatMetricNumber(parsed!.target, parsed!)).toBe("1.482");
  });

  it("parses numeric inputs directly", () => {
    const parsed = parseMetricValue(57030);
    expect(parsed).not.toBeNull();
    expect(parsed?.target).toBe(57030);
    expect(formatMetricNumber(parsed!.target, parsed!)).toBe("57.030");
  });
});
