"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Check, ExternalLink } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { useSession } from "@/features/auth/hooks";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { testPrintAgent } from "@/lib/thermal-print";
import { toastAction } from "@/lib/toast-action";
import {
  fetchOperationalSettings,
  fetchSystemHealthSummary,
  updateOperationalSettings,
  updateOutlet,
} from "../api";
import { SettingsPageShell } from "./settings-page-shell";
import { ProfilStrukSection } from "./profil-struk-section";
import { PrinterRoutingSection } from "./printer-routing-section";
import { AturanSystemSection } from "./aturan-system-section";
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

  const healthQuery = useQuery({
    queryKey: ["system", "health-summary"],
    queryFn: fetchSystemHealthSummary,
    enabled: Boolean(currentOutlet?.id) && canManageOutlets,
    staleTime: 30_000,
  });

  const serverSettings: AdminSettingsData = useMemo(() => {
    const op = operationalQuery.data;
    return {
      outletProfile: {
        namaRestoran: currentOutlet?.name ?? "",
        alamatOutlet: currentOutlet?.address ?? "",
        kontakNIB: op?.receipt_contact ?? currentOutlet?.phone ?? "",
        headerBannerWifi: op?.receipt_header ?? "",
        wifiInfo: op?.wifi_info ?? "",
        footerLinkReview: op?.receipt_footer ?? "",
      },
      printers: op?.printer_routing ?? [],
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
        wifi_info: current.outletProfile.wifiInfo.trim() || null,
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
        toast.info("Bridge printer thermal belum diaktifkan pada server kasir ini.");
        return;
      }
      if (res.reachable) {
        toastAction("print", `Print Agent merespons normal (${res.printer.width})`);
      } else {
        toast.error("Print Agent tidak terjangkau. Periksa koneksi jaringan printer.");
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
        toast.info(`${printer.name}: Bridge printer thermal belum diaktifkan.`);
        return;
      }
      if (res.reachable) {
        toastAction("print", `Struk uji berhasil dikirim ke ${printer.name}`);
      } else {
        toast.error(`${printer.name}: gagal menjangkau bridge printer.`);
      }
    } catch (err) {
      toast.error(toApiError(err).message);
    }
  };

  const handleResetToDefault = () => {
    const resetData: AdminSettingsData = {
      outletProfile: {
        namaRestoran: currentOutlet?.name ?? "",
        alamatOutlet: currentOutlet?.address ?? "",
        kontakNIB: currentOutlet?.phone ?? "",
        headerBannerWifi: "Terima kasih telah berkunjung",
        wifiInfo: "",
        footerLinkReview: "Sampai jumpa kembali",
      },
      printers: serverSettings.printers,
      rules: {
        modeOpenTable: "Manual oleh Staff (Disarankan)",
        wajibInputModalAwal: true,
        blindCashCount: true,
        taxPercent: 10,
        serviceChargePercent: 5,
        roundingIncrement: 100,
        payAtEnd: true,
      },
    };
    setDraftSettings(resetData);
    saveMutation.mutate(resetData);
  };

  const health = healthQuery.data;

  return (
    <>
      <SettingsPageShell
        activeKey="system"
        greeting="Pengaturan Sistem, Outlet & Hardware"
        contextNote={`Outlet aktif: ${currentOutlet?.name ?? "Outlet"} · Routing Kitchen & Bar aktif.`}
        actions={
          <>
            <button
              type="button"
              onClick={() => setIsResetModalOpen(true)}
              disabled={saveMutation.isPending}
              className="border-specular-neutral flex h-[36px] shrink-0 cursor-pointer items-center rounded-[8px] bg-white px-4 text-[13px] font-medium whitespace-nowrap text-[#18181B] transition-all hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none active:scale-98 disabled:opacity-50"
            >
              Reset Default
            </button>

            <button
              type="button"
              onClick={() => saveMutation.mutate(settings)}
              disabled={saveMutation.isPending}
              className="border-specular-primary flex h-[36px] shrink-0 cursor-pointer items-center gap-2 rounded-[8px] px-4 text-[13px] font-semibold whitespace-nowrap text-white shadow-sm transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none active:scale-98 disabled:opacity-60"
              style={{
                background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
              }}
            >
              <Check className="h-4 w-4 text-white" />
              <span>{saveMutation.isPending ? "Menyimpan..." : "Simpan Perubahan"}</span>
            </button>
          </>
        }
      >
        {operationalQuery.isError && (
          <div className="rounded-[12px] border border-rose-200 bg-rose-50 px-4 py-3 text-[12.5px] text-rose-700">
            Gagal memuat pengaturan operasional: {toApiError(operationalQuery.error).message}
          </div>
        )}

        <div id="profil">
          <ProfilStrukSection data={settings.outletProfile} onChange={handleProfileChange} />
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

        {health && (
          <section className="border-specular-neutral flex w-full shrink-0 flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E7] px-5 py-4">
              <div>
                <h2 className="text-[16px] font-semibold tracking-tight text-[#09090B]">
                  Kesehatan Infrastruktur POS
                </h2>
                <p className="mt-0.5 text-[12px] text-[#71717A]">
                  Status live PostgreSQL, Redis, Reverb Realtime, dan Antrean Background (Horizon).
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={health.links.horizon}
                  target="_blank"
                  rel="noreferrer"
                  className="border-specular-neutral inline-flex h-[32px] items-center gap-1.5 rounded-[8px] bg-white px-3 text-[12px] font-medium whitespace-nowrap text-[#18181B] hover:bg-zinc-50"
                >
                  <span>Horizon Queue</span>
                  <ExternalLink className="size-3 text-[#71717A]" />
                </a>
                <a
                  href={health.links.pulse}
                  target="_blank"
                  rel="noreferrer"
                  className="border-specular-neutral inline-flex h-[32px] items-center gap-1.5 rounded-[8px] bg-white px-3 text-[12px] font-medium whitespace-nowrap text-[#18181B] hover:bg-zinc-50"
                >
                  <span>Laravel Pulse</span>
                  <ExternalLink className="size-3 text-[#71717A]" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 divide-y divide-[#F4F4F5] px-5 py-3 text-[13px] sm:grid-cols-4 sm:divide-y-0">
              <div className="py-1.5">
                <span className="block text-[11.5px] text-[#71717A]">Database</span>
                <span className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-[#09090B]">
                  <span
                    className={`size-1.5 rounded-full ${health.database.ok ? "bg-[#059669]" : "bg-[#DC2626]"}`}
                  />
                  {health.database.ok ? "Terhubung" : "Gangguan"} ({health.database.driver})
                </span>
              </div>
              <div className="py-1.5">
                <span className="block text-[11.5px] text-[#71717A]">Redis Cache</span>
                <span className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-[#09090B]">
                  <span
                    className={`size-1.5 rounded-full ${health.cache_redis.ok ? "bg-[#059669]" : "bg-[#DC2626]"}`}
                  />
                  {health.cache_redis.ok ? "Aktif" : "Gangguan"} ({health.cache_redis.driver})
                </span>
              </div>
              <div className="py-1.5">
                <span className="block text-[11.5px] text-[#71717A]">Realtime &amp; Mail</span>
                <span className="mt-0.5 block font-medium text-[#09090B]">
                  {health.broadcast.driver} · {health.mail.host || health.mail.mailer}
                </span>
              </div>
              <div className="py-1.5">
                <span className="block text-[11.5px] text-[#71717A]">Antrean Horizon</span>
                <span className="mt-0.5 block font-mono font-medium text-[#09090B] tabular-nums">
                  {Object.values(health.queue.pending ?? {}).reduce((a, b) => a + b, 0)} pending ·{" "}
                  {health.queue.driver}
                </span>
              </div>
            </div>
          </section>
        )}
      </SettingsPageShell>

      {isResetModalOpen && (
        <ResetConfirmationModal
          isOpen={isResetModalOpen}
          onClose={() => setIsResetModalOpen(false)}
          onConfirm={handleResetToDefault}
        />
      )}
    </>
  );
}
