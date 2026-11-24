"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { AdminSidebar } from "@/features/admin/components/admin-sidebar";
import { AdminTopbar } from "@/features/admin/components/admin-topbar";
import { ProfilStrukSection } from "./profil-struk-section";
import { PrinterRoutingSection } from "./printer-routing-section";
import { AturanSystemSection } from "./aturan-system-section";
import { ResetConfirmationModal } from "./reset-confirmation-modal";
import { DEFAULT_SETTINGS_DATA } from "../data";
import type {
  AdminSettingsData,
  OutletProfileSettings,
  PrinterStationItem,
  SystemRulesSettings,
} from "../types";

export function AdminSettingsView() {
  const [settings, setSettings] = useState<AdminSettingsData>(DEFAULT_SETTINGS_DATA);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const handleProfileChange = (field: keyof OutletProfileSettings, value: string) => {
    setSettings((prev) => ({
      ...prev,
      outletProfile: {
        ...prev.outletProfile,
        [field]: value,
      },
    }));
  };

  const handleRuleChange = <K extends keyof SystemRulesSettings>(
    key: K,
    value: SystemRulesSettings[K],
  ) => {
    setSettings((prev) => ({
      ...prev,
      rules: {
        ...prev.rules,
        [key]: value,
      },
    }));
  };

  const handleTestAllPrinters = () => {
    showToast("Mengirim sinyal tes cetak ke seluruh printer station (3 stasiun)...");
  };

  const handleTestSinglePrinter = (printer: PrinterStationItem) => {
    showToast(`✓ Perintah tes cetak berhasil dikirim ke ${printer.name}`);
  };

  const handleSaveChanges = () => {
    showToast("✓ Pengaturan sistem, outlet & hardware berhasil disimpan!");
  };

  const handleResetToDefault = () => {
    setSettings(DEFAULT_SETTINGS_DATA);
    showToast("✓ Seluruh pengaturan berhasil dikembalikan ke standar awal outlet.");
  };

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      {/* Sidebar: Settings is active */}
      <AdminSidebar
        activePath="/admin/settings"
        variant="workspace"
        brandSubtitle="Denah Meja"
        userRole="Shift · Counter"
        showLogout={true}
      />

      {/* Main Content Column */}
      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF0F4]">
        {/* Topbar Header */}
        <AdminTopbar
          greeting="Pengaturan Sistem, Outlet & Hardware"
          userName="Ana R."
          userRole="Shift · Counter"
        />

        {/* Dashboard Well / Content Scroll Area */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-3.5 pb-3.5">
          <main className="border-specular-neutral relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto rounded-[16px] bg-[#F5F6F8] p-4 lg:p-5">
            {/* Toast Notification */}
            {toastMessage && (
              <div className="border-specular-neutral sticky top-0 z-50 animate-in self-end rounded-[10px] bg-[#18181B] px-4 py-2 text-[12.5px] font-medium text-white shadow-lg fade-in slide-in-from-top-2">
                {toastMessage}
              </div>
            )}

            {/* Top Action Strip */}
            <div className="flex min-h-[38px] shrink-0 flex-col justify-between gap-3 sm:flex-row sm:items-center">
              {/* Left Status Line */}
              <p className="text-[13px] font-normal text-[#52525B]">
                Outlet aktif: Senopati #01 · Routing otomatis ke Kitchen & Bar Station aktif.
              </p>

              {/* Right Action Buttons */}
              <div className="flex shrink-0 items-center gap-2 self-end sm:self-auto">
                {/* Btn · Reset Default */}
                <button
                  type="button"
                  onClick={() => setIsResetModalOpen(true)}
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

            {/* Section 1: Profil Outlet & Format Struk */}
            <ProfilStrukSection data={settings.outletProfile} onChange={handleProfileChange} />

            {/* Section 2: Printer & Routing Station (Kitchen / Bar) */}
            <PrinterRoutingSection
              printers={settings.printers}
              onTestAll={handleTestAllPrinters}
              onTestPrinter={handleTestSinglePrinter}
            />

            {/* Section 3: Aturan Table Session, Shift & Kas */}
            <AturanSystemSection rules={settings.rules} onChangeRule={handleRuleChange} />
          </main>
        </div>
      </div>

      {/* Modal · Konfirmasi Reset */}
      <ResetConfirmationModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onConfirm={handleResetToDefault}
      />
    </div>
  );
}
