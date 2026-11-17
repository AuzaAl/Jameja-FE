"use client";

import { useState } from "react";
import { X, ChevronDown } from "lucide-react";
import type { GatewayCredential } from "../types";

interface KelolaKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  gateway: GatewayCredential;
  onSave: (updated: GatewayCredential) => void;
  onTestWebhook: () => void;
  showToast: (msg: string) => void;
}

const PROVIDER_OPTIONS: Array<{
  provider: string;
  mode: "Production" | "Sandbox";
  label: string;
}> = [
  { provider: "Midtrans", mode: "Production", label: "Midtrans · Production" },
  { provider: "Midtrans", mode: "Sandbox", label: "Midtrans · Sandbox" },
  { provider: "Xendit", mode: "Production", label: "Xendit · Production" },
  { provider: "Doku", mode: "Production", label: "Doku · Production" },
];

export function KelolaKeyModal({
  isOpen,
  onClose,
  gateway,
  onSave,
  onTestWebhook,
  showToast,
}: KelolaKeyModalProps) {
  const [providerMode, setProviderMode] = useState<string>(`${gateway.provider} · ${gateway.mode}`);
  const [serverKey, setServerKey] = useState(gateway.serverKey);
  const [webhookUrl, setWebhookUrl] = useState(gateway.webhookUrl);
  const [isProviderDropdownOpen, setIsProviderDropdownOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopyWebhook = async () => {
    try {
      await navigator.clipboard.writeText(webhookUrl);
      setCopied(true);
      showToast("✓ Webhook URL berhasil disalin ke clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast("URL Webhook disalin: " + webhookUrl);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = PROVIDER_OPTIONS.find((p) => p.label === providerMode) || {
      provider: "Midtrans",
      mode: "Production" as const,
      label: "Midtrans · Production",
    };

    onSave({
      ...gateway,
      provider: matched.provider,
      mode: matched.mode,
      serverKey,
      webhookUrl,
      status: "Terhubung",
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex animate-in items-center justify-center bg-black/60 p-4 backdrop-blur-[4px] duration-200 select-none fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="relative flex w-full max-w-[460px] animate-in flex-col overflow-hidden rounded-[16px] bg-white shadow-[0_20px_40px_rgba(9,9,11,0.18)] duration-150 zoom-in-95"
        style={{
          border: "1px solid transparent",
          backgroundImage:
            "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
          backgroundOrigin: "border-box",
          backgroundClip: "padding-box, border-box",
        }}
      >
        {/* Header (458x50) */}
        <div className="flex min-h-[50px] items-center justify-between px-5 py-4">
          <h3 className="text-[15px] font-semibold text-[#09090B]">Kredensial Payment Gateway</h3>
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

        {/* Body (458x246) */}
        <form onSubmit={handleSubmit} className="flex flex-col">
          <div className="flex flex-col gap-3 p-5">
            {/* Field: Provider & Mode (418x59) */}
            <div className="relative flex flex-col gap-1.5">
              <label className="text-[12px] font-semibold text-[#18181B]">Provider & Mode</label>
              <button
                type="button"
                onClick={() => setIsProviderDropdownOpen((prev) => !prev)}
                className="flex h-[38px] w-full cursor-pointer items-center justify-between rounded-[10px] bg-[#F7F7FA] px-3 text-left text-[13px] font-normal text-[#09090B] transition-all hover:bg-zinc-100"
                style={{
                  border: "1px solid transparent",
                  backgroundImage:
                    "linear-gradient(#F7F7FA, #F7F7FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                  backgroundOrigin: "border-box",
                  backgroundClip: "padding-box, border-box",
                }}
              >
                <span>{providerMode}</span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#71717A]" />
              </button>

              {/* Dropdown Options */}
              {isProviderDropdownOpen && (
                <div className="absolute top-full right-0 left-0 z-30 mt-1 flex flex-col gap-0.5 rounded-[10px] border border-zinc-200 bg-white p-1.5 shadow-lg">
                  {PROVIDER_OPTIONS.map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => {
                        setProviderMode(opt.label);
                        setIsProviderDropdownOpen(false);
                      }}
                      className={`flex cursor-pointer items-center rounded-[6px] px-3 py-2 text-left text-[13px] font-medium transition-colors ${
                        providerMode === opt.label
                          ? "bg-[#EEF6FF] text-[#2563EB]"
                          : "text-[#09090B] hover:bg-zinc-50"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Field: Server Key (418x59) */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-semibold text-[#18181B]">Server Key</label>
              <input
                type="text"
                value={serverKey}
                onChange={(e) => setServerKey(e.target.value)}
                required
                placeholder="midtrans_prod_live_••••••••8a2f"
                className="h-[38px] w-full rounded-[10px] bg-[#F7F7FA] px-3 font-mono text-[13px] font-normal text-[#09090B] transition-all outline-none placeholder:text-[#A1A1AA] focus:ring-1 focus:ring-[#2563EB]"
                style={{
                  border: "1px solid transparent",
                  backgroundImage:
                    "linear-gradient(#F7F7FA, #F7F7FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                  backgroundOrigin: "border-box",
                  backgroundClip: "padding-box, border-box",
                }}
              />
            </div>

            {/* Field: Webhook Callback URL (Auto PAID) (418x64) */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-semibold text-[#18181B]">
                Webhook Callback URL (Auto PAID)
              </label>
              <div
                className="flex h-[43px] w-full items-center justify-between gap-2 rounded-[10px] bg-[#F7F7FA] px-3"
                style={{
                  border: "1px solid transparent",
                  backgroundImage:
                    "linear-gradient(#F7F7FA, #F7F7FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                  backgroundOrigin: "border-box",
                  backgroundClip: "padding-box, border-box",
                }}
              >
                <input
                  type="text"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  className="w-full truncate bg-transparent font-mono text-[13px] font-normal text-[#09090B] outline-none"
                />
                {/* Action Pill (46x21, rounded-[8px]) */}
                <button
                  type="button"
                  onClick={handleCopyWebhook}
                  className="flex h-[21px] min-w-[46px] shrink-0 cursor-pointer items-center justify-center rounded-[8px] bg-[#EEF6FF] px-2.5 text-[11px] font-semibold text-[#2563EB] transition-colors hover:bg-blue-100"
                  title="Salin ke clipboard"
                >
                  {copied ? "Tersalin" : "Salin"}
                </button>
              </div>
            </div>
          </div>

          <div className="h-[1px] w-full bg-[#E4E4E7]" />

          {/* Footer (458x61) - Space Between */}
          <div className="flex min-h-[61px] items-center justify-between px-5 py-3.5">
            {/* Tes Webhook (Left) */}
            <button
              type="button"
              onClick={onTestWebhook}
              className="flex h-[33px] cursor-pointer items-center rounded-[10px] bg-white px-3 text-[12px] font-medium text-[#18181B] transition-all hover:bg-zinc-50 active:scale-98"
              style={{
                border: "1px solid transparent",
                backgroundImage:
                  "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                backgroundOrigin: "border-box",
                backgroundClip: "padding-box, border-box",
              }}
            >
              Tes Webhook
            </button>

            {/* Simpan Key (Right) */}
            <button
              type="submit"
              className="flex h-[32px] cursor-pointer items-center rounded-[10px] px-4 text-[13px] font-semibold text-white shadow-sm transition-opacity hover:opacity-90 active:scale-98"
              style={{
                background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
              }}
            >
              Simpan Key
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
