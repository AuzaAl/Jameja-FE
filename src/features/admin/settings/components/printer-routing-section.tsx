"use client";

import { Printer } from "lucide-react";
import type { PrinterStationItem } from "../types";

interface PrinterRoutingSectionProps {
  printers: PrinterStationItem[];
  onTestAll: () => void;
  onTestPrinter: (printer: PrinterStationItem) => void;
  onToggleStatus?: (printerId: string) => void;
}

export function PrinterRoutingSection({
  printers,
  onTestAll,
  onTestPrinter,
  onToggleStatus,
}: PrinterRoutingSectionProps) {
  return (
    <div className="border-specular-neutral flex w-full shrink-0 flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs">
      {/* Section Header */}
      <div className="flex min-h-[71px] flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center">
        <div className="flex flex-col">
          <h2 className="text-[16px] font-semibold tracking-tight text-[#09090B]">
            Printer &amp; Routing Station (Kitchen / Bar)
          </h2>
          <p className="mt-0.5 text-[12px] font-normal text-[#52525B] select-text">
            Routing otomatis tiket pesanan makanan ke Kitchen dan minuman ke Bar Station.
          </p>
        </div>

        {/* Action: Uji Cetak Semua */}
        <button
          type="button"
          onClick={onTestAll}
          className="border-specular-neutral flex h-[33px] shrink-0 cursor-pointer items-center gap-2 self-start rounded-[8px] bg-white px-3.5 text-[12.5px] font-medium text-[#18181B] transition-all hover:bg-zinc-50 active:scale-98 sm:self-auto"
        >
          <Printer className="h-3.5 w-3.5 text-[#18181B]" />
          <span>Uji Cetak Semua</span>
        </button>
      </div>

      <div className="h-[1px] w-full bg-[#E4E4E7]" />

      {/* Printer Rows */}
      <div className="flex flex-col">
        {printers.map((p, idx) => (
          <div key={p.id} className="flex flex-col">
            <div className="flex min-h-[68px] items-center justify-between px-5 py-3.5">
              {/* Left Column: Device Info */}
              <div className="flex flex-col">
                <span className="text-[13.5px] font-medium text-[#09090B]">{p.name}</span>
                <span className="text-[12px] font-normal text-[#71717A]">{p.deviceModel}</span>
              </div>

              {/* Right Column: Status + Test Button */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onToggleStatus?.(p.id)}
                  title="Klik untuk ubah status aktif printer"
                  className={`border-specular-status flex cursor-pointer items-center gap-1.5 rounded-[6px] px-2.5 py-1 transition-opacity hover:opacity-85 ${
                    p.status === "Online"
                      ? "bg-[#ECFDF5] text-[#065F46] [--specular-color:#059669]"
                      : "bg-[#F4F4F5] text-[#52525B] [--specular-color:#71717A]"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      p.status === "Online" ? "bg-[#059669]" : "bg-[#71717A]"
                    }`}
                  />
                  <span className="text-[11.5px] leading-none font-medium">{p.status}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onTestPrinter(p)}
                  className="border-specular-neutral flex h-[29px] cursor-pointer items-center rounded-[6px] bg-white px-3 text-[12px] font-medium text-[#18181B] transition-all hover:bg-zinc-50 active:scale-98"
                >
                  Tes
                </button>
              </div>
            </div>

            {idx < printers.length - 1 && <div className="h-[1px] w-full bg-[#F4F4F5]" />}
          </div>
        ))}
      </div>
    </div>
  );
}
