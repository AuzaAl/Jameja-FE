"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import type { Route } from "next";
import { Check, ShieldAlert } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AdminTopbar } from "@/features/admin/components/admin-topbar";
import { useSession } from "@/features/auth/hooks";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { testPrintAgent } from "@/lib/thermal-print";
import { toastAction } from "@/lib/toast-action";
import { fetchOperationalSettings, updateOperationalSettings, updateOutlet } from "../api";
import { ProfilStrukSection } from "./profil-struk-section";
import { PrinterRoutingSection } from "./printer-routing-section";
import { AturanSystemSection } from "./aturan-system-section";
import { DEFAULT_SETTINGS_DATA } from "../data";
import type {
  AdminSettingsData,
  OutletProfileSettings,
  PrinterStationItem,
  SystemRulesSettings,
} from "../types";

const ResetConfirmationModal = dynamic(
  () => import("./reset-confirmation-modal").then((m) => m.ResetConfirmationModal),
  { ssr: false },
);

const SETTINGS_TABS: Array<{ label: string; href: Route; active?: boolean }> = [
  { label: "Sistem & Hardware", href: "/admin/settings" as Route, active: true },
  { label: "Outlet", href: "/admin/settings/outlet" as Route },
  { label: "Shift & Kasir", href: "/admin/settings/shift-kasir" as Route },
  { label: "Notifikasi", href: "/admin/settings/notifikasi" as Route },
  { label: "Hak Akses", href: "/admin/settings/roles" as Route },
];

export function AdminSettingsView() {
  const queryClient = useQueryClient();
  const { user, currentOutlet } = useSession();
  const canManageOutlets = user?.role === "admin";

  const [draftSettings, setDraftSettings] = useState<AdminSettingsData | null>(null);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const operationalQuery = useQuery({
    queryKey: queryKeys.settings.operational(),
    queryFn: fetchOperationalSettings,
    enabled: Boolean(currentOutlet?.id) && canManageOutlets,
  });

  const serverSettings: AdminSettingsData = useMemo(() => {
    const op = operationalQuery.data;
    return {
      outletProfile: {
        namaRestoran: currentOutlet?.name ?? DEFAULT_SETTINGS_DATA.outletProfile.namaRestoran,
        alamatOutlet: currentOutlet?.address ?? DEFAULT_SETTINGS_DATA.outletProfile.alamatOutlet,
        kontakNIB:
          op?.receipt_contact ??
          currentOutlet?.phone ??
          DEFAULT_SETTINGS_DATA.outletProfile.kontakNIB,
        headerBannerWifi:
          op?.receipt_header ?? DEFAULT_SETTINGS_DATA.outletProfile.headerBannerWifi,
        footerLinkReview:
          op?.receipt_footer ?? DEFAULT_SETTINGS_DATA.outletProfile.footerLinkReview,
      },
      printers:
        op?.printer_routing && op.printer_routing.length > 0
          ? op.printer_routing
          : DEFAULT_SETTINGS_DATA.printers,
      rules: {
        modeOpenTable: op?.auto_open_session_on_qr
          ? "Otomatis saat QR Pertama Discan"
          : "Manual oleh Staff (Disarankan)",
        wajibInputModalAwal: op?.require_opening_cash ?? true,
        blindCashCount: op?.blind_cash_count ?? true,
        taxPercent: op ? op.tax_percent : 10,
        serviceChargePercent: op ? op.service_charge_percent : 5,
        roundingIncrement: op ? op.rounding_increment : 100,
        payAtEnd: op ? op.pay_at_end : true,
      },
    };
  }, [operationalQuery.data, currentOutlet]);

  const settings = draftSettings ?? serverSettings;

  const saveMutation = useMutation({
    mutationFn: async (current: AdminSettingsData) => {
      if (currentOutlet?.id) {
        await updateOutlet(currentOutlet.id, {
          name: current.outletProfile.namaRestoran.trim() || currentOutlet.name,
          address: current.outletProfile.alamatOutlet.trim() || null,
          phone: current.outletProfile.kontakNIB.trim() || null,
        });
      }

      return updateOperationalSettings({
        tax_percent: Number(current.rules.taxPercent ?? 10),
        service_charge_percent: Number(current.rules.serviceChargePercent ?? 5),
        rounding_increment: Number(current.rules.roundingIncrement ?? 0),
        pay_at_end: Boolean(current.rules.payAtEnd ?? true),
        receipt_contact: current.outletProfile.kontakNIB.trim() || null,
        receipt_header: current.outletProfile.headerBannerWifi.trim() || null,
        receipt_footer: current.outletProfile.footerLinkReview.trim() || null,
        auto_open_session_on_qr: current.rules.modeOpenTable === "Otomatis saat QR Pertama Discan",
        require_opening_cash: Boolean(current.rules.wajibInputModalAwal),
        blind_cash_count: Boolean(current.rules.blindCashCount),
        printer_routing: current.printers,
      });
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.settings.operational() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.outlets.list() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() }),
      ]);
      setDraftSettings(null);
      toastAction("save", "Pengaturan outlet & operasional berhasil disimpan ke server");
    },
    onError: (err) => {
      toast.error(toApiError(err).message);
    },
  });

  const handleProfileChange = (field: keyof OutletProfileSettings, value: string) => {
    setDraftSettings({
      ...settings,
      outletProfile: { ...settings.outletProfile, [field]: value },
    });
  };

  const handleRuleChange = <K extends keyof SystemRulesSettings>(
    key: K,
    value: SystemRulesSettings[K],
  ) => {
    setDraftSettings({
      ...settings,
      rules: { ...settings.rules, [key]: value },
    });
  };

  const handleTogglePrinterStatus = (printerId: string) => {
    setDraftSettings({
      ...settings,
      printers: settings.printers.map((p) =>
        p.id === printerId ? { ...p, status: p.status === "Online" ? "Offline" : "Online" } : p,
      ),
    });
  };

  const handleTestAllPrinters = async () => {
    try {
      const res = await testPrintAgent();
      if (!res.enabled) {
        toast.info(
          `Print Agent belum diaktifkan (PRINT_AGENT_ENABLED=false, target ${res.agent_url}). Siap digunakan bila hardware terpasang.`,
        );
        return;
      }
      if (res.reachable) {
        toastAction("print", `Print Agent merespons normal (${res.printer.width})`);
      } else {
        toast.error(`Print Agent tidak terjangkau di ${res.agent_url}`);
      }
    } catch (err) {
      toast.error(toApiError(err).message);
    }
  };

  const handleTestSinglePrinter = async (printer: PrinterStationItem) => {
    if (printer.status === "Offline") {
      toast.error(`Printer ${printer.name} sedang offline`);
      return;
    }
    try {
      const res = await testPrintAgent();
      if (!res.enabled) {
        toast.info(
          `${printer.name}: Print Agent dalam mode siap-pasang (PRINT_AGENT_ENABLED=false).`,
        );
        return;
      }
      if (res.reachable) {
        toastAction("print", `Struk uji berhasil dikirim ke ${printer.name}`);
      } else {
        toast.error(`${printer.name}: gagal menjangkau bridge di ${res.agent_url}`);
      }
    } catch (err) {
      toast.error(toApiError(err).message);
    }
  };

  const handleResetToDefault = () => {
    const resetData: AdminSettingsData = {
      ...DEFAULT_SETTINGS_DATA,
      outletProfile: {
        ...DEFAULT_SETTINGS_DATA.outletProfile,
        namaRestoran: currentOutlet?.name ?? DEFAULT_SETTINGS_DATA.outletProfile.namaRestoran,
      },
      rules: {
        ...DEFAULT_SETTINGS_DATA.rules,
        taxPercent: 10,
        serviceChargePercent: 5,
        roundingIncrement: 100,
        payAtEnd: true,
      },
    };
    setDraftSettings(resetData);
    saveMutation.mutate(resetData);
  };

  return (
    <div className="flex h-full min-w-0 flex-1 overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF0F4]">
        <AdminTopbar greeting="Pengaturan Sistem, Outlet & Hardware" />

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-3.5 pb-3.5">
          <main className="border-specular-neutral relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto rounded-[16px] bg-[#F5F6F8] p-4 lg:p-5">
            {/* Sub-navigation across Settings sections */}
            <nav
              aria-label="Navigasi Pengaturan"
              className="flex flex-wrap items-center gap-1.5 border-b border-[#E4E4E7] pb-3"
            >
              {SETTINGS_TABS.map((tab) => (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={
                    tab.active
                      ? "border-specular-status rounded-[8px] bg-[#EFF6FF] px-3 py-1.5 text-[12.5px] font-semibold text-[#2563EB] [--specular-color:#2563EB]"
                      : "rounded-[8px] px-3 py-1.5 text-[12.5px] font-medium text-[#52525B] transition-colors hover:bg-white hover:text-[#09090B]"
                  }
                >
                  {tab.label}
                </Link>
              ))}
            </nav>

            {user && !canManageOutlets ? (
              <div className="border-specular-neutral flex flex-1 flex-col items-center justify-center rounded-[16px] bg-white p-8 text-center">
                <div className="mb-3 flex size-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <ShieldAlert className="size-6" />
                </div>
                <h2 className="text-[15px] font-semibold text-[#09090B]">
                  Akses Terbatas untuk Peran Supervisor
                </h2>
                <p className="mt-1 max-w-md text-[13px] text-[#71717A]">
                  Pengaturan sistem, tarif pajak, dan hardware outlet hanya dapat dikelola oleh
                  Admin Outlet.
                </p>
                <Link
                  href="/admin"
                  className="border-specular-primary mt-4 inline-flex h-9 items-center rounded-[8px] bg-[#09090B] px-4 text-[12.5px] font-semibold text-white"
                >
                  Kembali ke Dashboard
                </Link>
              </div>
            ) : (
              <>
                <div className="flex min-h-[38px] shrink-0 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <p className="text-[13px] font-normal text-[#52525B]">
                    Outlet aktif: {currentOutlet?.name ?? "Jameja Outlet"} · Routing Kitchen &amp;
                    Bar aktif.
                  </p>

                  <div className="flex shrink-0 items-center gap-2 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={() => setIsResetModalOpen(true)}
                      disabled={saveMutation.isPending}
                      className="border-specular-neutral flex h-[38px] cursor-pointer items-center rounded-[8px] bg-white px-4 text-[13px] font-medium text-[#18181B] transition-all hover:bg-zinc-50 active:scale-98 disabled:opacity-50"
                    >
                      Reset Default
                    </button>

                    <button
                      type="button"
                      onClick={() => saveMutation.mutate(settings)}
                      disabled={saveMutation.isPending}
                      className="border-specular-primary flex h-[36px] cursor-pointer items-center gap-2 rounded-[8px] px-4 text-[13px] font-semibold text-white shadow-sm transition-opacity hover:opacity-90 active:scale-98 disabled:opacity-60"
                      style={{
                        background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
                      }}
                    >
                      <Check className="h-4 w-4 text-white" />
                      <span>{saveMutation.isPending ? "Menyimpan..." : "Simpan Perubahan"}</span>
                    </button>
                  </div>
                </div>

                {operationalQuery.isError && (
                  <div className="rounded-[12px] border border-rose-200 bg-rose-50 px-4 py-3 text-[12.5px] text-rose-700">
                    Gagal memuat pengaturan operasional:{" "}
                    {toApiError(operationalQuery.error).message}
                  </div>
                )}

                <div id="profil">
                  <ProfilStrukSection
                    data={settings.outletProfile}
                    onChange={handleProfileChange}
                  />
                </div>

                <div id="printer">
                  <PrinterRoutingSection
                    printers={settings.printers}
                    onTestAll={handleTestAllPrinters}
                    onTestPrinter={handleTestSinglePrinter}
                    onToggleStatus={handleTogglePrinterStatus}
                  />
                </div>

                <div id="aturan">
                  <AturanSystemSection rules={settings.rules} onChangeRule={handleRuleChange} />
                </div>
              </>
            )}
          </main>
        </div>
      </div>

      {isResetModalOpen && (
        <ResetConfirmationModal
          isOpen={isResetModalOpen}
          onClose={() => setIsResetModalOpen(false)}
          onConfirm={handleResetToDefault}
        />
      )}
    </div>
  );
}
