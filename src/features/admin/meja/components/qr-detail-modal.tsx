"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { X, Printer, Download, QrCode, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { downloadTableQrSvg, fetchTableQr } from "../api";
import type { AdminTableItem } from "../types";

interface QrDetailModalProps {
  table: AdminTableItem | null;
  isOpen: boolean;
  onClose: () => void;
  onToggleStatus: (tableId: string) => void;
}

export function QrDetailModal({ table, isOpen, onClose, onToggleStatus }: QrDetailModalProps) {
  const [isCopied, setIsCopied] = useState(false);

  const qrQuery = useQuery({
    queryKey: queryKeys.tables.qr(table?.id ?? ""),
    queryFn: () => fetchTableQr(table!.id),
    enabled: isOpen && Boolean(table),
  });

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !table) return null;

  const qrUrl =
    qrQuery.data?.qr.payload ??
    table.qrCodeUrl ??
    `https://jameja.id/qr/${table.code.toLowerCase()}`;
  const qrSvgDataUrl = qrQuery.data?.qr.svg
    ? `data:image/svg+xml;utf8,${encodeURIComponent(qrQuery.data.qr.svg)}`
    : null;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(qrUrl);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = async () => {
    try {
      await downloadTableQrSvg(table.id, qrQuery.data?.qr.file_name);
      toast.success(`Kartu QR Meja ${table.code} berhasil diunduh`);
    } catch (err) {
      toast.error(toApiError(err).message);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex animate-in items-center justify-center bg-black/40 p-4 backdrop-blur-xs duration-150 select-none fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="border-specular-neutral flex w-full max-w-[420px] animate-in flex-col gap-4 rounded-[16px] bg-white p-5 shadow-xl duration-150 zoom-in-95"
        role="dialog"
        aria-modal="true"
        aria-label={`Detail QR ${table.name}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#F4F4F5] pb-1">
          <div className="flex items-center gap-2.5">
            <div className="border-specular-neutral inline-flex h-[38px] min-w-[60px] shrink-0 items-center justify-center rounded-[8px] bg-[#F4F4F5] px-2.5 text-[13px] font-semibold whitespace-nowrap text-[#09090B] tabular-nums">
              {table.code}
            </div>
            <div>
              <h3 className="text-[15px] leading-tight font-semibold text-[#09090B]">
                {table.name}
              </h3>
              <p className="text-[12px] leading-tight text-[#71717A]">
                {table.area} &middot; {table.capacity} Kursi
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal detail QR"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px] text-[#71717A] transition-colors hover:bg-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* QR Code Graphic Frame */}
        <div className="border-specular-neutral flex flex-col items-center justify-center gap-3 rounded-[12px] bg-[#FAFAFA] p-6">
          <div className="border-specular-neutral relative flex h-[180px] w-[180px] flex-col items-center justify-center rounded-[12px] bg-white p-3 shadow-sm">
            {qrSvgDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrSvgDataUrl}
                alt={`QR Code Meja ${table.code}`}
                className="h-full w-full object-contain"
              />
            ) : (
              <div className="relative flex h-full w-full items-center justify-center">
                <QrCode className="h-full w-full stroke-[1.25] text-[#09090B]" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex h-8 w-8 items-center justify-center rounded-[6px] border-2 border-white bg-black shadow-md">
                    <span className="text-[10px] font-semibold tracking-tighter text-white">
                      JM
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="w-full text-center">
            <span className="text-[12px] font-semibold text-[#09090B]">
              Pindai untuk Pesan Mandiri
            </span>
            <p className="mt-0.5 truncate text-[11px] text-[#71717A]" title={qrUrl}>
              URL: {qrUrl}
            </p>
          </div>
        </div>

        {/* Info & Status Row */}
        <div className="flex items-center justify-between px-1 text-[12px]">
          <div className="flex items-center gap-1.5">
            <span className="text-[#71717A]">Status:</span>
            {table.status === "QR Aktif" ? (
              <span className="inline-flex items-center gap-1 font-semibold text-[#065F46]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#065F46]" />
                Aktif
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-medium text-[#52525B]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#52525B]" />
                Nonaktif
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => onToggleStatus(table.id)}
            className="flex items-center gap-1 text-[11.5px] font-medium text-[#2563EB] hover:underline"
          >
            <RefreshCw className="h-3 w-3" />
            {table.status === "QR Aktif" ? "Nonaktifkan QR" : "Aktifkan QR"}
          </button>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleDownload}
            className="border-specular-neutral flex h-[36px] items-center justify-center gap-2 rounded-[8px] bg-white text-[12px] font-semibold text-[#18181B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download SVG</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="border-specular-primary flex h-[36px] items-center justify-center gap-2 rounded-[8px] bg-gradient-to-r from-[#18181B] to-[#09090B] text-[12px] font-semibold text-white shadow-sm transition-all hover:bg-black active:scale-95"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Cetak Kartu QR</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleCopyLink}
          className="-mt-1 text-center text-[11px] text-[#71717A] transition-colors hover:text-[#09090B]"
        >
          {isCopied ? "✓ Tautan berhasil disalin!" : "Salin Tautan Self-Order Meja"}
        </button>
      </div>
    </div>
  );
}
