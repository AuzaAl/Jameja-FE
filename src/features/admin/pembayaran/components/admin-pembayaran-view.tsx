"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { AdminTopbar } from "@/features/admin/components/admin-topbar";
import { MetodePembayaranSection } from "./metode-pembayaran-section";
import { PajakAturanSection } from "./pajak-aturan-section";
import { RekeningGatewaySection } from "./rekening-gateway-section";

const UbahRekeningModal = dynamic(
  () => import("./ubah-rekening-modal").then((m) => m.UbahRekeningModal),
  { ssr: false },
);

const KelolaKeyModal = dynamic(() => import("./kelola-key-modal").then((m) => m.KelolaKeyModal), {
  ssr: false,
});

const TambahMetodeModal = dynamic(
  () => import("./tambah-metode-modal").then((m) => m.TambahMetodeModal),
  { ssr: false },
);
import { DEFAULT_PEMBAYARAN_DATA } from "../data";
import type {
  PembayaranSettingsData,
  PaymentMethodItem,
  TaxRuleSettings,
  SettlementAccount,
  GatewayCredential,
} from "../types";

export function AdminPembayaranView() {
  const searchParams = useSearchParams();
  const initialModal = searchParams?.get("modal");

  const [data, setData] = useState<PembayaranSettingsData>(DEFAULT_PEMBAYARAN_DATA);
  const [isUbahRekeningOpen, setIsUbahRekeningOpen] = useState(
    initialModal === "ubah-rekening" || initialModal === "rekening",
  );
  const [isKelolaKeyOpen, setIsKelolaKeyOpen] = useState(
    initialModal === "kelola-key" || initialModal === "key",
  );
  const [isTambahMetodeOpen, setIsTambahMetodeOpen] = useState(false);

  const showToast = (msg: string) => {
    toast.success(msg.replace(/^✓\s*/, ""));
  };

  const handleToggleMethod = (id: string) => {
    setData((prev) => ({
      ...prev,
      methods: prev.methods.map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m)),
    }));
  };

  const handleAddMethod = (newMethod: PaymentMethodItem) => {
    setData((prev) => ({
      ...prev,
      methods: [...prev.methods, newMethod],
    }));
    showToast(`✓ Metode ${newMethod.name} berhasil ditambahkan!`);
  };

  const handleChangeTaxRule = <K extends keyof TaxRuleSettings>(
    key: K,
    value: TaxRuleSettings[K],
  ) => {
    setData((prev) => ({
      ...prev,
      taxRules: {
        ...prev.taxRules,
        [key]: value,
      },
    }));
  };

  const handleSaveSettlement = (updated: SettlementAccount) => {
    setData((prev) => ({
      ...prev,
      settlement: updated,
    }));
    showToast("✓ Rekening bank settlement berhasil diperbarui & terverifikasi!");
  };

  const handleSaveGateway = (updated: GatewayCredential) => {
    setData((prev) => ({
      ...prev,
      gateway: updated,
    }));
    showToast("✓ Kredensial Payment Gateway & webhook callback berhasil disimpan!");
  };

  const handleTestWebhook = () => {
    showToast("✓ Webhook callback berhasil diuji! Response: 200 OK (Simulator PAID)");
  };

  const handleSaveChanges = () => {
    showToast("✓ Pengaturan pembayaran, QRIS & pajak berhasil disimpan!");
  };

  const handleResetToDefault = () => {
    setData(DEFAULT_PEMBAYARAN_DATA);
    showToast("✓ Seluruh pengaturan pembayaran dikembalikan ke standar awal.");
  };

  // Dynamic status text matching selected model
  const statusLine = `Outlet aktif: Senopati #01 · Model ${data.taxRules.modelTagihanSession.includes("Pay at End") ? "Pay at End (1 Table Session = 1 Tagihan)" : "Pay First (Bayar di Awal)"}.`;

  return (
    <div className="flex h-full min-w-0 flex-1 overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      {/* Main Content Column */}
      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF0F4]">
        {/* Topbar Header */}
        <AdminTopbar
          greeting="Pengaturan Pembayaran, QRIS & Pajak"
          userName="Ana R."
          userRole="Shift · Counter"
        />

        {/* Dashboard Well / Content Scroll Area */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-3.5 pb-3.5">
          <main className="border-specular-neutral relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto rounded-[16px] bg-[#F5F6F8] p-4 lg:p-5">
            {/* Top Action Strip */}
            <div className="flex min-h-[38px] shrink-0 flex-col justify-between gap-3 sm:flex-row sm:items-center">
              {/* Left Status Line */}
              <p className="text-[13px] font-normal text-[#52525B]">{statusLine}</p>

              {/* Right Action Buttons */}
              <div className="flex shrink-0 items-center gap-2 self-end sm:self-auto">
                {/* Btn · Reset Default */}
                <button
                  type="button"
                  onClick={handleResetToDefault}
                  className="border-specular-neutral flex h-[38px] cursor-pointer items-center rounded-[8px] bg-white px-4 text-[13px] font-medium text-[#18181B] transition-all hover:bg-zinc-50 active:scale-98"
                >
                  Reset Default
                </button>

                {/* Btn · Simpan Perubahan */}
                <button
                  type="button"
                  onClick={handleSaveChanges}
                  className="border-specular-primary flex h-[36px] cursor-pointer items-center gap-2 rounded-[8px] px-4 text-[13px] font-semibold text-white shadow-sm transition-opacity hover:opacity-90 active:scale-98"
                  style={{
                    background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
                  }}
                >
                  <Check className="h-4 w-4 text-white" />
                  <span>Simpan Perubahan</span>
                </button>
              </div>
            </div>

            {/* Section 1 · Metode Pembayaran (PRD Kasir & Self-Service) */}
            <MetodePembayaranSection
              methods={data.methods}
              onToggleMethod={handleToggleMethod}
              onOpenAddModal={() => setIsTambahMetodeOpen(true)}
            />

            {/* Section 2 · Pajak, Biaya Layanan & Aturan Tagihan */}
            <PajakAturanSection taxRules={data.taxRules} onChangeRule={handleChangeTaxRule} />

            {/* Section 3 · Rekening Settlement & Gateway */}
            <RekeningGatewaySection
              settlement={data.settlement}
              gateway={data.gateway}
              onOpenUbahRekening={() => setIsUbahRekeningOpen(true)}
              onOpenKelolaKey={() => setIsKelolaKeyOpen(true)}
            />
          </main>
        </div>
      </div>

      {/* Modal · Ubah Rekening Bank Settlement */}
      {isUbahRekeningOpen && (
        <UbahRekeningModal
          isOpen={isUbahRekeningOpen}
          onClose={() => setIsUbahRekeningOpen(false)}
          settlement={data.settlement}
          onSave={handleSaveSettlement}
        />
      )}

      {/* Modal · Kredensial Payment Gateway */}
      {isKelolaKeyOpen && (
        <KelolaKeyModal
          isOpen={isKelolaKeyOpen}
          onClose={() => setIsKelolaKeyOpen(false)}
          gateway={data.gateway}
          onSave={handleSaveGateway}
          onTestWebhook={handleTestWebhook}
          showToast={showToast}
        />
      )}

      {/* Modal · Tambah Metode */}
      {isTambahMetodeOpen && (
        <TambahMetodeModal
          isOpen={isTambahMetodeOpen}
          onClose={() => setIsTambahMetodeOpen(false)}
          onAddMethod={handleAddMethod}
        />
      )}
    </div>
  );
}
