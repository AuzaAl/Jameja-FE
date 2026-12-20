"use client";

import { useMemo, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const SHORT_MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const WEEKDAY_LABELS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

const pad2 = (n: number) => String(n).padStart(2, "0");

export function parseLocalDateTimeValue(value: string): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
} | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  if (month < 0 || month > 11 || day < 1 || day > 31 || hour > 23 || minute > 59) return null;
  return { year, month, day, hour, minute };
}

export function formatLocalDateTimeValue(parts: {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
}): string {
  return `${parts.year}-${pad2(parts.month + 1)}-${pad2(parts.day)}T${pad2(parts.hour)}:${pad2(parts.minute)}`;
}

export function formatDisplayDateTime(value: string): string {
  const parsed = parseLocalDateTimeValue(value);
  if (!parsed) return "";
  return `${parsed.day} ${SHORT_MONTH_NAMES[parsed.month]} ${parsed.year} · ${pad2(parsed.hour)}:${pad2(parsed.minute)}`;
}

function clampInt(raw: string, min: number, max: number): number {
  const num = Number.parseInt(raw, 10);
  if (Number.isNaN(num)) return min;
  return Math.min(max, Math.max(min, num));
}

export interface DateTimeFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  defaultHour?: number;
  defaultMinute?: number;
  disabled?: boolean;
  className?: string;
}

/**
 * Custom soft calendar + 24-hour time picker built on Radix Popover.
 * Emits/consumes local `YYYY-MM-DDTHH:mm` strings so it works reliably
 * across all browsers and embedded webviews where native datetime-local fails.
 */
export function DateTimeField({
  label,
  value,
  onChange,
  placeholder = "Pilih tanggal & jam",
  defaultHour = 0,
  defaultMinute = 0,
  disabled = false,
  className,
}: DateTimeFieldProps) {
  const parsed = useMemo(() => parseLocalDateTimeValue(value), [value]);
  const [open, setOpen] = useState(false);

  const [viewYear, setViewYear] = useState(() => parsed?.year ?? new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(() => parsed?.month ?? new Date().getMonth());

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) {
      const target = parsed ?? {
        year: new Date().getFullYear(),
        month: new Date().getMonth(),
      };
      setViewYear(target.year);
      setViewMonth(target.month);
    }
  };

  const today = new Date();
  const todayY = today.getFullYear();
  const todayM = today.getMonth();
  const todayD = today.getDate();

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  // Monday-first grid index (0 = Mon, 6 = Sun)
  const firstWeekday = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7;

  const calendarCells: Array<number | null> = [];
  for (let i = 0; i < firstWeekday; i += 1) calendarCells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) calendarCells.push(day);

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const selectDay = (day: number) => {
    onChange(
      formatLocalDateTimeValue({
        year: viewYear,
        month: viewMonth,
        day,
        hour: parsed?.hour ?? defaultHour,
        minute: parsed?.minute ?? defaultMinute,
      }),
    );
  };

  const updateTime = (field: "hour" | "minute", raw: string) => {
    const base = parsed ?? {
      year: viewYear,
      month: viewMonth,
      day: todayD,
      hour: defaultHour,
      minute: defaultMinute,
    };
    const nextHour = field === "hour" ? clampInt(raw, 0, 23) : base.hour;
    const nextMinute = field === "minute" ? clampInt(raw, 0, 59) : base.minute;
    onChange(
      formatLocalDateTimeValue({
        year: base.year,
        month: base.month,
        day: base.day,
        hour: nextHour,
        minute: nextMinute,
      }),
    );
  };

  const displayText = formatDisplayDateTime(value);

  return (
    <div className={cn("space-y-1.5", className)}>
      <span className="block text-[12px] font-medium text-[#27272A]">{label}</span>

      <Popover open={open} onOpenChange={handleOpenChange}>
        <div className="relative flex items-center">
          <PopoverTrigger asChild disabled={disabled}>
            <button
              type="button"
              aria-label={label}
              className={cn(
                "flex h-[38px] w-full cursor-pointer items-center justify-between gap-2 rounded-[9px] bg-[#F4F5F7] px-3 text-left text-[13px] transition outline-none focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#09090B]/10 disabled:cursor-not-allowed disabled:opacity-60",
                displayText ? "text-[#09090B]" : "text-[#A1A1AA]",
                displayText && !disabled && "pr-8",
              )}
            >
              <span className="truncate tabular-nums">{displayText || placeholder}</span>
              {!displayText && (
                <Calendar className="size-3.5 shrink-0 text-[#71717A]" aria-hidden="true" />
              )}
            </button>
          </PopoverTrigger>

          {displayText && !disabled && (
            <button
              type="button"
              onClick={() => onChange("")}
              aria-label={`Hapus ${label}`}
              className="absolute right-2 flex size-5 cursor-pointer items-center justify-center rounded-full text-[#71717A] transition hover:bg-black/10 hover:text-[#09090B]"
            >
              <X className="size-3" aria-hidden="true" />
            </button>
          )}
        </div>

        <PopoverContent
          align="start"
          sideOffset={6}
          className="z-[60] w-[268px] gap-3 rounded-[14px] border-0 bg-white p-3.5 shadow-[0_12px_36px_rgba(9,9,11,0.14)] ring-1 ring-black/[0.06]"
        >
          {/* Month Navigation */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Bulan sebelumnya"
              className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-[#52525B] transition hover:bg-[#F4F5F7] hover:text-[#09090B]"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="text-[13px] font-semibold text-[#09090B]">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Bulan berikutnya"
              className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-[#52525B] transition hover:bg-[#F4F5F7] hover:text-[#09090B]"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          {/* Weekday Labels */}
          <div className="grid grid-cols-7 gap-0.5 text-center">
            {WEEKDAY_LABELS.map((dayLabel) => (
              <span key={dayLabel} className="py-1 text-[10.5px] font-medium text-[#A1A1AA]">
                {dayLabel}
              </span>
            ))}

            {calendarCells.map((day, index) => {
              if (day === null) {
                return <span key={`empty-${index}`} className="h-8" />;
              }

              const isSelected =
                parsed?.year === viewYear && parsed?.month === viewMonth && parsed?.day === day;
              const isToday = todayY === viewYear && todayM === viewMonth && todayD === day;

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => selectDay(day)}
                  className={cn(
                    "mx-auto flex size-8 cursor-pointer items-center justify-center rounded-[8px] text-[12.5px] tabular-nums transition",
                    isSelected
                      ? "bg-[#09090B] font-semibold text-white"
                      : isToday
                        ? "bg-[#F4F5F7] font-semibold text-[#09090B] hover:bg-[#E4E4E7]"
                        : "text-[#3F3F46] hover:bg-[#F4F5F7]",
                  )}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* 24-Hour Time Controls */}
          <div className="flex items-center justify-between border-t border-black/[0.06] pt-2.5">
            <span className="text-[12px] font-medium text-[#71717A]">Jam (24j)</span>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min={0}
                max={23}
                aria-label="Jam"
                value={pad2(parsed?.hour ?? defaultHour)}
                onChange={(e) => updateTime("hour", e.target.value)}
                className="h-8 w-12 rounded-[8px] bg-[#F4F5F7] text-center font-mono text-[12.5px] text-[#09090B] tabular-nums outline-none focus:bg-white focus:ring-2 focus:ring-[#09090B]/10"
              />
              <span className="text-[12px] font-semibold text-[#71717A]">:</span>
              <input
                type="number"
                min={0}
                max={59}
                aria-label="Menit"
                value={pad2(parsed?.minute ?? defaultMinute)}
                onChange={(e) => updateTime("minute", e.target.value)}
                className="h-8 w-12 rounded-[8px] bg-[#F4F5F7] text-center font-mono text-[12.5px] text-[#09090B] tabular-nums outline-none focus:bg-white focus:ring-2 focus:ring-[#09090B]/10"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
              className="cursor-pointer rounded-[8px] px-2.5 py-1.5 text-[12px] font-medium text-[#71717A] transition hover:bg-[#F4F5F7] hover:text-[#18181B]"
            >
              Kosongkan
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="cursor-pointer rounded-[8px] bg-[#09090B] px-3.5 py-1.5 text-[12px] font-semibold text-white transition hover:opacity-90"
            >
              Selesai
            </button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
