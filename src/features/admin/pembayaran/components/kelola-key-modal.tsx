"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";

import type { GatewayCredential } from "../types";

interface KelolaKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  gateway: GatewayCredential;
  isTestingWebhook?: boolean;
  onTestWebhook: () => void;
}

export function KelolaKeyModal({
  isOpen,
  onClose,
  gateway,
  isTestingWebhook = false,
  onTestWebhook,
}: KelolaKeyModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopyWebhook = async () => {
    try {
      await navigator.clipboard.writeText(gateway.webhookUrl);
      setCopied(true);
      toast.success("Webhook URL berhasil disalin");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.info(`Webhook URL: ${gateway.webhookUrl}`);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex animate-in items-center justify-center bg-black/60 p-4 backdrop-blur-[4px] duration-200 select-none fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="border-specular-neutral relative flex w-full max-w-[460px] animate-in flex-col overflow-hidden rounded-[16px] bg-white shadow-[0_20px_40px_rgba(9,9,11,0.18)] duration-150 zoom-in-95">
        <div className="flex min-h-[50px] items-center justify-between px-5 py-4">
          <h3 className="text-[15px] font-semibold text-[#09090B]">Status Payment Gateway</h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] text-[#71717A] transition-colors hover:bg-zinc-100 hover:text-[#09090B]"
            aria-label="Tutup"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="h-[1px] w-full bg-[#E4E4E7]" />

        <div className="flex flex-col gap-3.5 p-5">
          <div className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-[#18181B]">Provider &amp; Mode</span>
            <div className="border-specular-neutral flex h-[38px] items-center justify-between rounded-[10px] bg-[#F7F7FA] px-3 text-[13px] text-[#09090B]">
              <span>
                {gateway.provider} · {gateway.mode}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#3F3F46]">
                <span
                  className={`size-1.5 rounded-full ${
                    gateway.status === "Terhubung" ? "bg-[#059669]" : "bg-[#DC2626]"
                  }`}
                />
                {gateway.status}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-[#18181B]">Server Key Aktif</span>
            <div className="border-specular-neutral flex h-[38px] items-center rounded-[10px] bg-[#F7F7FA] px-3 font-mono text-[13px] text-[#09090B]">
              {gateway.serverKey}
            </div>
            <p className="text-[11.5px] text-[#71717A]">
              Kredensial gateway dikelola aman di konfigurasi server (environment).
            </p>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-[#18181B]">
              Webhook Callback URL (Auto PAID)
            </span>
            <div className="border-specular-neutral flex h-[40px] w-full items-center justify-between gap-2 rounded-[10px] bg-[#F7F7FA] px-3">
              <span className="min-w-0 truncate font-mono text-[12.5px] text-[#09090B]">
                {gateway.webhookUrl}
              </span>
              <button
                type="button"
                onClick={handleCopyWebhook}
                className="shrink-0 cursor-pointer rounded-[6px] border border-[#E4E4E7] bg-white px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-[#18181B] transition hover:bg-zinc-50"
              >
                {copied ? "Tersalin" : "Salin"}
              </button>
            </div>
          </div>
        </div>

        <div className="h-[1px] w-full bg-[#E4E4E7]" />

        <div className="flex min-h-[60px] items-center justify-between px-5 py-3.5">
          <button
            type="button"
            disabled={isTestingWebhook}
            onClick={onTestWebhook}
            className="border-specular-neutral flex h-[34px] cursor-pointer items-center rounded-[8px] bg-white px-3.5 text-[12.5px] font-medium whitespace-nowrap text-[#18181B] transition-all hover:bg-zinc-50 active:scale-98 disabled:opacity-60"
          >
            {isTestingWebhook ? "Menguji..." : "Tes Webhook"}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="border-specular-primary flex h-[34px] cursor-pointer items-center rounded-[8px] px-4 text-[13px] font-semibold whitespace-nowrap text-white shadow-sm transition-opacity hover:opacity-90"
            style={{
              background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
            }}
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
