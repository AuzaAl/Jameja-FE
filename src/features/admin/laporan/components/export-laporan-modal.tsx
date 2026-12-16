"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Check, Download, X } from "lucide-react";
import { toast } from "sonner";
import {
  exportReportToCsv,
  exportReportToPdf,
  type ExportSectionKey,
  type ReportExportPayload,
} from "../export-utils";

interface ExportLaporanModalProps {
  isOpen: boolean;
  onClose: () => void;
  period: string;
  dateRange: string;
  outlet: string;
  reportData: Omit<ReportExportPayload, "period" | "dateRange" | "outlet" | "sections">;
  onBackendExport?: (format: "csv" | "xlsx") => Promise<string>;
  onOpenPdfPreview?: (payload: ReportExportPayload) => void;
}

type ExportFormat = "pdf" | "csv" | "xlsx";

const SECTION_BASE: Array<{ key: ExportSectionKey; label: string }> = [
  { key: "kpi", label: "Ringkasan KPI Penjualan" },
  { key: "dailyTrend", label: "Tren Pendapatan Harian" },
  { key: "categories", label: "Distribusi Kategori Menu" },
  { key: "topMenus", label: "Top 5 Menu Terlaris" },
  { key: "paymentChannels", label: "Saluran Pembayaran" },
];

export function ExportLaporanModal({
  isOpen,
  onClose,
  period,
  dateRange,
  outlet,
  reportData,
  onBackendExport,
  onOpenPdfPreview,
}: ExportLaporanModalProps) {
  const [format, setFormat] = useState<ExportFormat>("pdf");
  const [isExporting, setIsExporting] = useState(false);
  const [selectedSections, setSelectedSections] = useState<ExportSectionKey[]>([
    "kpi",
    "dailyTrend",
    "categories",
    "topMenus",
    "paymentChannels",
  ]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sectionOptions = SECTION_BASE.map((item) => {
    let meta = "";
    if (item.key === "kpi") meta = `${reportData.kpis.length} metrik`;
    else if (item.key === "dailyTrend") meta = `${reportData.dailyRevenue.length} titik tanggal`;
    else if (item.key === "categories") meta = `${reportData.categories.length} kategori`;
    else if (item.key === "topMenus") meta = `${reportData.topMenus.length} menu`;
    else meta = `${reportData.paymentChannels.length} saluran`;
    return { ...item, meta };
  });

  const allSelected = selectedSections.length === sectionOptions.length;

  const toggleSection = (key: ExportSectionKey) => {
    setSelectedSections((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
    );
  };

  const handleToggleAll = () => {
    if (allSelected) {
      setSelectedSections([]);
    } else {
      setSelectedSections(sectionOptions.map((s) => s.key));
    }
  };

  const handleConfirmExport = async () => {
    if (selectedSections.length === 0 || isExporting) return;

    const payload: ReportExportPayload = {
      period,
      dateRange,
      outlet,
      sections: selectedSections,
      ...reportData,
    };

    try {
      setIsExporting(true);
      if (format === "pdf") {
        if (onOpenPdfPreview) {
          onOpenPdfPreview(payload);
        } else {
          exportReportToPdf(payload);
        }
        toast.success(`Preview dokumen PDF untuk ${period} (${outlet}) dibuka.`);
      } else if (onBackendExport) {
        const fileName = await onBackendExport(format);
        toast.success(`Laporan ${format.toUpperCase()} (${fileName}) berhasil diunduh.`);
      } else {
        const fileName = exportReportToCsv(payload);
        toast.success(`Laporan CSV (${fileName}) berhasil diunduh.`);
      }
      onClose();
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex animate-in items-center justify-center bg-black/60 p-4 backdrop-blur-[5px] duration-150 select-none fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-laporan-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="border-specular-neutral flex max-h-[90dvh] w-full max-w-[520px] animate-in flex-col overflow-hidden rounded-[16px] bg-white shadow-[0_20px_40px_rgba(9,9,11,0.18)] duration-150 zoom-in-95"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#E4E4E7] bg-[#FAFAFA] px-5 py-4">
          <div className="min-w-0">
            <h3 id="export-laporan-title" className="text-[15px] font-semibold text-[#09090B]">
              Export Laporan Keuangan
            </h3>
            <p className="mt-0.5 truncate text-[12px] text-[#71717A]">
              {period} ({dateRange}) · {outlet}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal export laporan"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#71717A] transition-colors hover:bg-zinc-200/70 hover:text-[#09090B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-5">
          {/* Format Selection */}
          <div className="flex flex-col gap-2">
            <span className="text-[12px] font-semibold text-[#18181B]">Pilih Format Dokumen</span>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {/* PDF Option */}
              <button
                type="button"
                onClick={() => setFormat("pdf")}
                className={`relative flex cursor-pointer items-center gap-3 rounded-[12px] border p-3.5 text-left transition-all active:scale-[0.99] ${
                  format === "pdf"
                    ? "border-[#2563EB] bg-[#EFF6FF]/60 shadow-2xs"
                    : "border-[#D4D4D8] bg-white hover:border-[#A1A1AA] hover:bg-zinc-50/70"
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#F8F8FA] ring-1 ring-[#E4E4E7]">
                  <Image
                    src="/images/icons/file-pdf.svg"
                    alt="Ikon Dokumen PDF"
                    width={28}
                    height={28}
                    className="h-7 w-7 object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[13px] font-semibold text-[#09090B]">PDF</span>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#71717A]">
                    Cetak &amp; arsip
                  </p>
                </div>
                {format === "pdf" && (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-white">
                    <Check className="h-3 w-3 stroke-[2.5]" />
                  </span>
                )}
              </button>

              {/* CSV Option */}
              <button
                type="button"
                onClick={() => setFormat("csv")}
                className={`relative flex cursor-pointer items-center gap-3 rounded-[12px] border p-3.5 text-left transition-all active:scale-[0.99] ${
                  format === "csv"
                    ? "border-[#2563EB] bg-[#EFF6FF]/60 shadow-2xs"
                    : "border-[#D4D4D8] bg-white hover:border-[#A1A1AA] hover:bg-zinc-50/70"
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#F8F8FA] ring-1 ring-[#E4E4E7]">
                  <Image
                    src="/images/icons/file-csv.svg"
                    alt="Ikon Dokumen CSV"
                    width={28}
                    height={28}
                    className="h-7 w-7 object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[13px] font-semibold text-[#09090B]">CSV</span>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#71717A]">Tabel mentah</p>
                </div>
                {format === "csv" && (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-white">
                    <Check className="h-3 w-3 stroke-[2.5]" />
                  </span>
                )}
              </button>

              {/* XLSX Option */}
              <button
                type="button"
                onClick={() => setFormat("xlsx")}
                className={`relative flex cursor-pointer items-center gap-3 rounded-[12px] border p-3.5 text-left transition-all active:scale-[0.99] ${
                  format === "xlsx"
                    ? "border-[#2563EB] bg-[#EFF6FF]/60 shadow-2xs"
                    : "border-[#D4D4D8] bg-white hover:border-[#A1A1AA] hover:bg-zinc-50/70"
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-white font-mono text-[11px] font-bold text-[#18181B] ring-1 ring-[#E4E4E7]">
                  XLS
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[13px] font-semibold text-[#09090B]">Excel</span>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#71717A]">File .xlsx</p>
                </div>
                {format === "xlsx" && (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-white">
                    <Check className="h-3 w-3 stroke-[2.5]" />
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Data Sections Selection */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold text-[#18181B]">
                Data yang Disertakan ({selectedSections.length}/{sectionOptions.length})
              </span>
              <button
                type="button"
                onClick={handleToggleAll}
                className="cursor-pointer text-[12px] font-medium text-[#2563EB] hover:underline"
              >
                {allSelected ? "Kosongkan Semua" : "Pilih Semua"}
              </button>
            </div>

            <div className="divide-y divide-[#F4F4F5] overflow-hidden rounded-[12px] border border-[#E4E4E7] bg-white">
              {sectionOptions.map((opt) => {
                const checked = selectedSections.includes(opt.key);
                return (
                  <label
                    key={opt.key}
                    className="flex cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 transition-colors hover:bg-zinc-50/80"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSection(opt.key)}
                        className="h-4 w-4 shrink-0 cursor-pointer rounded border-[#D4D4D8] accent-[#09090B]"
                      />
                      <span className="truncate text-[13px] font-medium text-[#09090B]">
                        {opt.label}
                      </span>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#F4F4F5] px-2.5 py-0.5 text-[11px] font-medium text-[#52525B] tabular-nums">
                      {opt.meta}
                    </span>
                  </label>
                );
              })}
            </div>

            {selectedSections.length === 0 && (
              <p className="text-[11.5px] font-medium text-[#E11D48]">
                Pilih minimal 1 bagian data untuk diekspor.
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-[#E4E4E7] bg-[#FAFAFA] px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="border-specular-neutral flex h-[36px] shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-white px-4 text-[13px] font-medium whitespace-nowrap text-[#18181B] shadow-2xs transition-colors hover:bg-zinc-50"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={selectedSections.length === 0 || isExporting}
            onClick={handleConfirmExport}
            style={{
              background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
            }}
            className="border-specular-primary flex h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[10px] px-4 text-[13px] font-semibold whitespace-nowrap text-white shadow-xs transition-all hover:opacity-95 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Download className="h-3.5 w-3.5 text-white" />
            <span>
              {isExporting
                ? "Mengunduh..."
                : format === "pdf"
                  ? "Export PDF"
                  : format === "xlsx"
                    ? "Export Excel"
                    : "Export CSV"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
