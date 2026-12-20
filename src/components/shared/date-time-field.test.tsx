import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DateTimeField, formatDisplayDateTime, parseLocalDateTimeValue } from "./date-time-field";

describe("DateTimeField", () => {
  it("parses and formats local datetime strings cleanly", () => {
    expect(parseLocalDateTimeValue("2026-12-20T14:30")).toEqual({
      year: 2026,
      month: 11,
      day: 20,
      hour: 14,
      minute: 30,
    });
    expect(formatDisplayDateTime("2026-12-20T14:30")).toBe("20 Des 2026 · 14:30");
    expect(formatDisplayDateTime("")).toBe("");
  });

  it("opens calendar popover and selects a day with default time", () => {
    const onChange = vi.fn();
    render(<DateTimeField label="Mulai Tayang" value="2026-12-10T09:00" onChange={onChange} />);

    fireEvent.click(screen.getByRole("button", { name: "Mulai Tayang" }));
    expect(screen.getByText("Desember 2026")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "15" }));
    expect(onChange).toHaveBeenCalledWith("2026-12-15T09:00");
  });

  it("clears the selected value when clicking the clear icon", () => {
    const onChange = vi.fn();
    render(<DateTimeField label="Selesai Tayang" value="2026-12-20T23:59" onChange={onChange} />);

    fireEvent.click(screen.getByRole("button", { name: "Hapus Selesai Tayang" }));
    expect(onChange).toHaveBeenCalledWith("");
  });
});
