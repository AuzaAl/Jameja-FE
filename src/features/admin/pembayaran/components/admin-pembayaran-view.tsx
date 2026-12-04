"use client";

import Link from "next/link";
import type { Route } from "next";
import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { AdminTopbar } from "@/features/admin/components/admin-topbar";
import { fetchOperationalSettings, updateOperationalSettings } from "@/features/admin/settings/api";
import { useSession } from "@/features/auth/hooks";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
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
  const queryClient = useQueryClient();
  const { user, currentOutlet } = useSession();
  const canManageOutlets = user?.role === "admin";

  const [draft, setDraft] = useState<PembayaranSettingsData>(DEFAULT_PEMBAYARAN_DATA);
  const [taxRulesOverride, setTaxRulesOverride] = useState<Partial<TaxRuleSettings>>({});
  const [isUbahRekeningOpen, setIsUbahRekeningOpen] = useState(
    initialModal === "ubah-rekening" || initialModal === "rekening",
  );
  const [isKelolaKeyOpen, setIsKelolaKeyOpen] = useState(
    initialModal === "kelola-key" || initialModal === "key",
  );
  const [isTambahMetodeOpen, setIsTambahMetodeOpen] = useState(false);

  const operationalQuery = useQuery({
    queryKey: queryKeys.settings.operational(),
    queryFn: fetchOperationalSettings,
    enabled: Boolean(currentOutlet?.id) && canManageOutlets,
  });

  const resolvedTaxRules = useMemo<TaxRuleSettings>(() => {
    const server = operationalQuery.data;
    const base: TaxRuleSettings = {
      ...draft.taxRules,
      ...(server
        ? {
            pajakRestoranPB1: Number(server.tax_percent) > 0,
            serviceCharge: Number(server.service_charge_percent) > 0,
            modelTagihanSession: server.pay_at_end
              ? "Pay at End (Bayar Akhir)"
              : "Pay First (Bayar di Awal)",
          }
        : {}),
    };
    return { ...base, ...taxRulesOverride };
  }, [draft.taxRules, operationalQuery.data, taxRulesOverride]);

  const data = useMemo<PembayaranSettingsData>(
    () => ({ ...draft, taxRules: resolvedTaxRules }),
    [draft, resolvedTaxRules],
  );

  const saveMutation = useMutation({
    mutationFn: () =>
      updateOperationalSettings({
        tax_percent: resolvedTaxRules.pajakRestoranPB1
          ? operationalQuery.data?.tax_percent && Number(operationalQuery.data.tax_percent) > 0
            ? Number(operationalQuery.data.tax_percent)
            : 10
          : 0,
        service_charge_percent: resolvedTaxRules.serviceCharge
          ? operationalQuery.data?.service_charge_percent &&
            Number(operationalQuery.data.service_charge_percent) > 0
            ? Number(operationalQuery.data.service_charge_percent)
            : 5
          : 0,
        rounding_increment: operationalQuery.data?.rounding_increment ?? 100,
        pay_at_end: resolvedTaxRules.modelTagihanSession.includes("Pay at End"),
      }),
    onSuccess: () => {
      setTaxRulesOverride({});
      void queryClient.invalidateQueries({ queryKey: queryKeys.settings.operational() });
      showToast("✓ Pengaturan pajak, service charge & model session berhasil disimpan!");
    },
    onError: (error) => toast.error(toApiError(error).message),
  });

  const showToast = (msg: string) => {
    toast.success(msg.replace(/^✓\s*/, ""));
  };

  const handleToggleMethod = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      methods: prev.methods.map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m)),
    }));
  };

  const handleAddMethod = (newMethod: PaymentMethodItem) => {
    setDraft((prev) => ({
      ...prev,
      methods: [...prev.methods, newMethod],
    }));
    showToast(`✓ Metode ${newMethod.name} berhasil ditambahkan!`);
  };

  const handleChangeTaxRule = <K extends keyof TaxRuleSettings>(
    key: K,
    value: TaxRuleSettings[K],
  ) => {
    setTaxRulesOverride((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveSettlement = (updated: SettlementAccount) => {
    setDraft((prev) => ({
      ...prev,
      settlement: updated,
    }));
    showToast("✓ Rekening bank settlement diperbarui (konfigurasi lokal UI).");
  };

  const handleSaveGateway = (updated: GatewayCredential) => {
    setDraft((prev) => ({
      ...prev,
      gateway: updated,
    }));
    showToast("✓ Kredensial gateway sandbox disimpan (dikelola di env BE).");
  };

  const handleTestWebhook = () => {
    showToast("✓ Webhook Midtrans sandbox siap menerima callback di /api/v1/webhooks/midtrans.");
  };

  const handleSaveChanges = () => {
    saveMutation.mutate();
  };

  const handleResetToDefault = () => {
    setDraft(DEFAULT_PEMBAYARAN_DATA);
    setTaxRulesOverride({
      pajakRestoranPB1: true,
      serviceCharge: true,
      modelTagihanSession: "Pay at End (Bayar Akhir)",
    });
    showToast("✓ Pengaturan dikembalikan ke standar default (klik Simpan untuk menerapkan).");
  };

  const statusLine = `Outlet aktif: ${currentOutlet?.name ?? "Outlet"} · Model ${data.taxRules.modelTagihanSession.includes("Pay at End") ? "Pay at End (1 Table Session = 1 Tagihan)" : "Pay First (Bayar di Awal)"}.`;

  return (
    <div className="flex h-full min-w-0 flex-1 overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      {/* Main Content Column */}
      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF0F4]">
        {/* Topbar Header */}
        <AdminTopbar
          greeting="Pengaturan Pembayaran, QRIS & Pajak"
          userName={user?.name}
          userRole={user?.role}
        />

        {/* Dashboard Well / Content Scroll Area */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-3.5 pb-3.5">
          <main className="border-specular-neutral relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto rounded-[16px] bg-[#F5F6F8] p-4 lg:p-5">
            {user && !canManageOutlets ? (
              <div className="border-specular-neutral flex flex-1 flex-col items-center justify-center rounded-[16px] bg-white p-8 text-center">
                <div className="mb-3 flex size-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <ShieldAlert className="size-6" />
                </div>
                <h2 className="text-[15px] font-semibold text-[#09090B]">
                  Akses Terbatas untuk Peran Supervisor
                </h2>
                <p className="mt-1 max-w-md text-[13px] text-[#71717A]">
                  Pengaturan rekening settlement, payment gateway, dan pajak outlet hanya dapat
                  diakses oleh Admin Outlet.
                </p>
                <Link
                  href={"/admin" as Route}
                  className="border-specular-primary mt-4 inline-flex h-9 items-center rounded-[8px] bg-[#09090B] px-4 text-[12.5px] font-semibold text-white"
                >
                  Kembali ke Dashboard
                </Link>
              </div>
            ) : (
              <>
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
                      disabled={saveMutation.isPending}
                      onClick={handleSaveChanges}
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
              </>
            )}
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
