"use client";

import { Printer } from "lucide-react";
import type { PrinterStationItem } from "../types";

interface PrinterRoutingSectionProps {
  printers: PrinterStationItem[];
  onTestAll: () => void;
  onTestPrinter: (printer: PrinterStationItem) => void;
}

export function PrinterRoutingSection({
  printers,
  onTestAll,
  onTestPrinter,
}: PrinterRoutingSectionProps) {
  return (
    <div
      className="flex w-full shrink-0 flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs"
      style={{
        border: "1px solid transparent",
        backgroundImage:
          "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
        backgroundOrigin: "border-box",
        backgroundClip: "padding-box, border-box",
      }}
    >
      {/* Section Header */}
      <div className="flex min-h-[71px] flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center">
        <div className="flex flex-col">
          <p className="text-[12px] font-normal text-[#71717A]">
            Routing otomatis tiket pesanan makanan ke Kitchen dan minuman ke Bar Station.
          </p>
          <h2 className="mt-0.5 text-[16px] font-semibold tracking-tight text-[#09090B]">
            Printer & Routing Station (Kitchen / Bar)
          </h2>
        </div>

        {/* Action: Uji Cetak Semua */}
        <button
          type="button"
          onClick={onTestAll}
          className="flex h-[33px] shrink-0 cursor-pointer items-center gap-2 self-start rounded-[8px] bg-white px-3.5 text-[12.5px] font-medium text-[#18181B] transition-all hover:bg-zinc-50 active:scale-98 sm:self-auto"
          style={{
            border: "1px solid transparent",
            backgroundImage:
              "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
            backgroundOrigin: "border-box",
            backgroundClip: "padding-box, border-box",
          }}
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
                <div className="flex items-center gap-1.5 rounded-[6px] bg-[#ECFDF5] px-2.5 py-1 text-[#065F46]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
                  <span className="text-[11.5px] leading-none font-medium">{p.status}</span>
                </div>

                <button
                  type="button"
                  onClick={() => onTestPrinter(p)}
                  className="flex h-[29px] cursor-pointer items-center rounded-[6px] bg-white px-3 text-[12px] font-medium text-[#18181B] transition-all hover:bg-zinc-50 active:scale-98"
                  style={{
                    border: "1px solid transparent",
                    backgroundImage:
                      "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                    backgroundOrigin: "border-box",
                    backgroundClip: "padding-box, border-box",
                  }}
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
