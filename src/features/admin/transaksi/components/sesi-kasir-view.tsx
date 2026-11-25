"use client";

import { useState, useMemo, type CSSProperties } from "react";
import { Clock, Users, Monitor } from "lucide-react";
import { SearchInput } from "@/components/shared/search-input";
import { formatRupiah } from "../data";
import type {
  AdminTableSession,
  CashierShiftRecord,
  SessionFilterTab,
  TableSessionStatus,
} from "../types";

interface SesiKasirViewProps {
  sessions: AdminTableSession[];
  shifts: CashierShiftRecord[];
  onInspectSession: (session: AdminTableSession) => void;
}

const SESSION_BADGE_MAP: Record<
  TableSessionStatus,
  { bg: string; text: string; dot: string; specular: string }
> = {
  Aktif: {
    bg: "bg-[#FEF3C7]",
    text: "text-[#92400E]",
    dot: "bg-[#F59E0B]",
    specular: "#F59E0B",
  },
  "Menunggu Bayar": {
    bg: "bg-[#FFEDD5]",
    text: "text-[#9A3412]",
    dot: "bg-[#EA580C]",
    specular: "#EA580C",
  },
  Selesai: {
    bg: "bg-[#ECFDF5]",
    text: "text-[#065F46]",
    dot: "bg-[#10B981]",
    specular: "#10B981",
  },
  Digabung: {
    bg: "bg-[#F3E8FF]",
    text: "text-[#5B21B6]",
    dot: "bg-[#7C3AED]",
    specular: "#7C3AED",
  },
};

export function SesiKasirView({ sessions, shifts, onInspectSession }: SesiKasirViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<SessionFilterTab>("Semua");

  const counts = useMemo(
    () => ({
      all: sessions.length,
      aktif: sessions.filter((s) => s.status === "Aktif").length,
      menunggu: sessions.filter((s) => s.status === "Menunggu Bayar").length,
      selesai: sessions.filter((s) => s.status === "Selesai").length,
    }),
    [sessions],
  );

  const filteredSessions = useMemo(() => {
    return sessions.filter((ses) => {
      if (selectedFilter !== "Semua" && ses.status !== selectedFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        return (
          ses.sessionCode.toLowerCase().includes(q) ||
          ses.tableCode.toLowerCase().includes(q) ||
          ses.tableArea.toLowerCase().includes(q) ||
          ses.picStaff.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [sessions, selectedFilter, searchQuery]);

  const filterOptions: Array<{ key: SessionFilterTab; label: string; count: number }> = [
    { key: "Semua", label: "Semua", count: counts.all },
    { key: "Aktif", label: "Aktif", count: counts.aktif },
    { key: "Menunggu Bayar", label: "Menunggu Bayar", count: counts.menunggu },
    { key: "Selesai", label: "Selesai", count: counts.selesai },
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pr-0.5">
      {/* Shift Kasir Section */}
      <div className="border-specular-neutral flex shrink-0 flex-col gap-3 rounded-[16px] bg-white p-4 shadow-2xs lg:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-[14px] font-semibold text-[#09090B]">
              Shift Kasir &amp; Rekonsiliasi Laci
            </h2>
            <p className="text-[12px] text-[#71717A]">
              Pantau shift kasir berjalan serta riwayat tutup shift terminal POS.
            </p>
          </div>
          <span className="border-specular-status inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-2.5 py-1 text-[11.5px] font-medium text-[#065F46] [--specular-color:#10B981]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
            {shifts.filter((s) => s.status === "Shift Berjalan").length} Shift Aktif
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          {shifts.map((shift) => {
            const isRunning = shift.status === "Shift Berjalan";
            return (
              <div
                key={shift.id}
                className="border-specular-neutral flex flex-col justify-between gap-3 rounded-[12px] bg-[#F8F8FA] p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#18181B] text-[11px] font-semibold text-white">
                      {shift.cashierInitials}
                    </div>
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-[13px] font-semibold text-[#09090B]">
                        {shift.cashierName} ·{" "}
                        <span className="font-mono text-[12px] font-medium text-[#52525B]">
                          {shift.shiftCode}
                        </span>
                      </span>
                      <span className="flex items-center gap-1 truncate text-[11.5px] text-[#71717A]">
                        <Monitor className="h-3 w-3 shrink-0" />
                        {shift.terminalName}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      isRunning ? "bg-[#EFF6FF] text-[#1E40AF]" : "bg-[#E4E4E7]/70 text-[#3F3F46]"
                    }`}
                  >
                    {shift.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 border-t border-[#E4E4E7] pt-2.5 text-[11.5px]">
                  <div className="flex flex-col">
                    <span className="text-[#71717A]">Tunai Diharapkan</span>
                    <span className="font-semibold text-[#09090B] tabular-nums">
                      {formatRupiah(shift.expectedCashRp)}
                    </span>
                  </div>
                  <div className="flex flex-col text-right">
                    <span className="text-[#71717A]">Non-Tunai (QRIS/Kartu)</span>
                    <span className="font-semibold text-[#09090B] tabular-nums">
                      {formatRupiah(shift.nonCashSalesRp)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#71717A]">
                  <span>
                    {shift.openedAt}
                    {shift.closedAt ? ` – ${shift.closedAt}` : " – Sekarang"}
                  </span>
                  <span className="font-medium text-[#52525B] tabular-nums">
                    {shift.totalTransactions} transaksi
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Table Sessions Card */}
      <div className="border-specular-neutral flex min-h-[360px] flex-1 flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs">
        <div className="flex flex-col items-stretch justify-between gap-3 border-b border-[#E4E4E7] px-5 py-3.5 md:flex-row md:items-center">
          <SearchInput
            value={searchQuery}
            onValueChange={setSearchQuery}
            placeholder="Cari kode sesi, meja, area, atau PIC..."
            className="w-full md:w-[290px]"
            inputClassName="h-[34px] rounded-[10px] bg-[#F8F8FA] text-[13px] text-[#09090B] placeholder:text-[#71717A]"
          />

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-0.5">
            {filterOptions.map((opt) => {
              const isActive = selectedFilter === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setSelectedFilter(opt.key)}
                  className={`flex h-[27px] cursor-pointer items-center justify-center rounded-full px-3 text-[12px] font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? "border-specular-status bg-[#EFF6FF] text-[#2563EB] [--specular-color:#2563EB]"
                      : "bg-[#F4F4F5] text-[#52525B] hover:text-[#09090B]"
                  }`}
                >
                  {opt.label} ({opt.count})
                </button>
              );
            })}
          </div>
        </div>

        <div className="no-scrollbar flex-1 overflow-x-auto overflow-y-auto">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E4E4E7] bg-[#FAFAFA]/70">
                <th className="px-5 py-2.5 text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                  KODE SESI &amp; MEJA
                </th>
                <th className="w-[140px] px-4 py-2.5 text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                  TAMU &amp; DURASI
                </th>
                <th className="w-[150px] px-4 py-2.5 text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                  KANAL &amp; PIC
                </th>
                <th className="w-[100px] px-4 py-2.5 text-center text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                  ORDER
                </th>
                <th className="w-[145px] px-4 py-2.5 text-right text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                  TAGIHAN SESI
                </th>
                <th className="w-[150px] px-4 py-2.5 text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                  STATUS SESI
                </th>
                <th className="w-[120px] px-5 py-2.5 text-right text-[11px] font-semibold tracking-wider whitespace-nowrap text-[#71717A] uppercase">
                  AKSI
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F4F4F5]">
              {filteredSessions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[13px] text-[#71717A]">
                    Tidak ada sesi meja yang cocok dengan filter atau pencarian.
                  </td>
                </tr>
              ) : (
                filteredSessions.map((ses) => {
                  const badge = SESSION_BADGE_MAP[ses.status];
                  return (
                    <tr key={ses.id} className="group transition-colors hover:bg-zinc-50/70">
                      <td className="px-5 py-2.5">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[13px] font-semibold text-[#09090B]">
                              {ses.sessionCode}
                            </span>
                            <span className="rounded-full bg-[#F4F4F6] px-2 py-0.5 text-[11px] font-semibold text-[#18181B]">
                              {ses.tableCode}
                            </span>
                          </div>
                          <span className="text-[11.5px] text-[#71717A]">{ses.tableArea}</span>
                        </div>
                      </td>

                      <td className="px-4 py-2.5">
                        <div className="flex flex-col text-[12.5px]">
                          <span className="flex items-center gap-1 font-medium text-[#09090B] tabular-nums">
                            <Users className="h-3.5 w-3.5 text-[#71717A]" />
                            {ses.guestCount} Tamu
                          </span>
                          <span className="flex items-center gap-1 text-[11.5px] text-[#71717A] tabular-nums">
                            <Clock className="h-3 w-3" />
                            {ses.openedAt} ({ses.durationLabel})
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-2.5">
                        <div className="flex flex-col">
                          <span className="text-[12.5px] font-medium text-[#09090B]">
                            {ses.primaryChannel}
                          </span>
                          <span className="text-[11.5px] text-[#71717A]">PIC: {ses.picStaff}</span>
                        </div>
                      </td>

                      <td className="px-4 py-2.5 text-center font-mono text-[12.5px] font-medium text-[#09090B] tabular-nums">
                        {ses.orderCount}x
                      </td>

                      <td className="px-4 py-2.5 text-right text-[13px] font-semibold text-[#09090B] tabular-nums">
                        {formatRupiah(ses.runningTotalRp)}
                      </td>

                      <td className="px-4 py-2.5">
                        <span
                          style={{ "--specular-color": badge.specular } as CSSProperties}
                          className={`border-specular-status inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-medium ${badge.bg} ${badge.text}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                          {ses.status}
                        </span>
                      </td>

                      <td className="px-5 py-2.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onInspectSession(ses)}
                          className="border-specular-neutral inline-flex h-[30px] shrink-0 cursor-pointer items-center justify-center rounded-[8px] bg-white px-3 text-[12px] font-medium whitespace-nowrap text-[#09090B] shadow-2xs transition-colors hover:bg-zinc-50"
                        >
                          Lihat Sesi
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
