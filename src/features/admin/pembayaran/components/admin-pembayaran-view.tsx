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
import {
  fetchGatewayStatus,
  fetchOperationalSettings,
  testGatewayWebhook,
  updateOperationalSettings,
} from "@/features/admin/settings/api";
import { useSession } from "@/features/auth/hooks";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { MetodePembayaranSection } from "./metode-pembayaran-section";
import { PajakAturanSection } from "./pajak-aturan-section";
import { RekeningGatewaySection } from "./rekening-gateway-section";
import { DEFAULT_PEMBAYARAN_DATA } from "../data";
import type {
  BebanFeeMDR,
  GatewayCredential,
  PaymentMethodItem,
  SettlementAccount,
  TaxRuleSettings,
} from "../types";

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

function mapMdrBearerToLabel(value?: string | null): BebanFeeMDR {
  if (value === "customer" || value === "Dibebankan ke Pelanggan (Surcharge)") {
    return "Dibebankan ke Pelanggan (Surcharge)";
  }
  if (value === "split" || value === "Bagi 50/50") {
    return "Bagi 50/50";
  }
  return "Ditanggung Restoran";
}

function mapLabelToMdrBearer(label: BebanFeeMDR): string {
  if (label === "Dibebankan ke Pelanggan (Surcharge)") return "customer";
  if (label === "Bagi 50/50") return "split";
  return "merchant";
}

export function AdminPembayaranView() {
  const searchParams = useSearchParams();
  const initialModal = searchParams?.get("modal");
  const queryClient = useQueryClient();
  const { user, currentOutlet } = useSession();
  const canManageOutlets = user?.role === "admin";

  const [methodsOverride, setMethodsOverride] = useState<PaymentMethodItem[] | null>(null);
  const [settlementOverride, setSettlementOverride] = useState<SettlementAccount | null>(null);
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

  const gatewayQuery = useQuery({
    queryKey: ["settings", "gateway", currentOutlet?.id],
    queryFn: fetchGatewayStatus,
    enabled: Boolean(currentOutlet?.id) && canManageOutlets,
  });

  const resolvedMethods = useMemo<PaymentMethodItem[]>(() => {
    if (methodsOverride) return methodsOverride;
    const serverMethods = operationalQuery.data?.payment_methods_config;
    if (Array.isArray(serverMethods) && serverMethods.length > 0) {
      return serverMethods;
    }
    return DEFAULT_PEMBAYARAN_DATA.methods;
  }, [methodsOverride, operationalQuery.data?.payment_methods_config]);

  const resolvedSettlement = useMemo<SettlementAccount>(() => {
    if (settlementOverride) return settlementOverride;
    if (operationalQuery.data?.settlement_account) {
      return operationalQuery.data.settlement_account;
    }
    return DEFAULT_PEMBAYARAN_DATA.settlement;
  }, [operationalQuery.data, settlementOverride]);

  const resolvedTaxRules = useMemo<TaxRuleSettings>(() => {
    const server = operationalQuery.data;
    const base: TaxRuleSettings = {
      pajakRestoranPB1: server ? Number(server.tax_percent) > 0 : true,
      serviceCharge: server ? Number(server.service_charge_percent) > 0 : true,
      bebanFeeMDR: mapMdrBearerToLabel(server?.mdr_bearer),
      modelTagihanSession:
        server?.pay_at_end === false ? "Pay First (Bayar di Awal)" : "Pay at End (Bayar Akhir)",
    };
    return { ...base, ...taxRulesOverride };
  }, [operationalQuery.data, taxRulesOverride]);

  const resolvedGateway = useMemo<GatewayCredential>(() => {
    const gw = gatewayQuery.data;
    if (!gw) {
      return {
        provider: "Midtrans",
        mode: "Sandbox",
        serverKey: "Memuat status gateway...",
        webhookUrl: "/api/v1/webhooks/midtrans",
        status: "Terputus",
      };
    }
    return {
      provider: gw.provider,
      mode: gw.mode,
      serverKey: gw.server_key_masked,
      webhookUrl: gw.webhook_url,
      status: gw.is_configured ? "Terhubung" : "Terputus",
    };
  }, [gatewayQuery.data]);

  const taxPercentDisplay = resolvedTaxRules.pajakRestoranPB1
    ? Number(operationalQuery.data?.tax_percent ?? 10) || 10
    : 0;
  const servicePercentDisplay = resolvedTaxRules.serviceCharge
    ? Number(operationalQuery.data?.service_charge_percent ?? 5) || 5
    : 0;

  const saveMutation = useMutation({
    mutationFn: (overrideSettlement?: SettlementAccount) =>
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
        payment_methods_config: resolvedMethods,
        mdr_bearer: mapLabelToMdrBearer(resolvedTaxRules.bebanFeeMDR),
        settlement_account: overrideSettlement ?? resolvedSettlement,
      }),
    onSuccess: () => {
      setTaxRulesOverride({});
      setMethodsOverride(null);
      setSettlementOverride(null);
      void queryClient.invalidateQueries({ queryKey: queryKeys.settings.operational() });
      toast.success("Pengaturan pembayaran, metode & pajak berhasil disimpan");
    },
    onError: (error) => toast.error(toApiError(error).message),
  });

  const testWebhookMutation = useMutation({
    mutationFn: testGatewayWebhook,
    onSuccess: (res) => {
      toast.success(`Webhook ${res.mode} aktif di ${res.webhook_url}`);
    },
    onError: (error) => toast.error(toApiError(error).message),
  });

  const handleToggleMethod = (id: string) => {
    setMethodsOverride(
      resolvedMethods.map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m)),
    );
  };

  const handleAddMethod = (newMethod: PaymentMethodItem) => {
    setMethodsOverride([...resolvedMethods, newMethod]);
    toast.success(`Metode ${newMethod.name} ditambahkan. Klik Simpan Perubahan untuk menyimpan.`);
  };

  const handleChangeTaxRule = <K extends keyof TaxRuleSettings>(
    key: K,
    value: TaxRuleSettings[K],
  ) => {
    setTaxRulesOverride((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveSettlement = (updated: SettlementAccount) => {
    setSettlementOverride(updated);
    saveMutation.mutate(updated);
  };

  const handleResetToDefault = () => {
    setMethodsOverride(DEFAULT_PEMBAYARAN_DATA.methods);
    setTaxRulesOverride({
      pajakRestoranPB1: true,
      serviceCharge: true,
      bebanFeeMDR: "Ditanggung Restoran",
      modelTagihanSession: "Pay at End (Bayar Akhir)",
    });
    toast.info(
      "Pengaturan dikembalikan ke standar default. Klik Simpan Perubahan untuk menerapkan.",
    );
  };

  const statusLine = `Outlet aktif: ${currentOutlet?.name ?? "Outlet"} · Model ${resolvedTaxRules.modelTagihanSession.includes("Pay at End") ? "Pay at End (1 Table Session = 1 Tagihan)" : "Pay First (Bayar di Awal)"}.`;

  return (
    <div className="flex h-full min-w-0 flex-1 overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF0F4]">
        <AdminTopbar
          greeting="Pengaturan Pembayaran, QRIS & Pajak"
          userName={user?.name}
          userRole={user?.role}
        />

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-3.5 pb-3.5">
          <main className="border-specular-neutral relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto rounded-[16px] bg-[#F5F6F8] p-4 lg:p-5">
            {user && !canManageOutlets ? (
              <div className="border-specular-neutral flex flex-1 flex-col items-center justify-center rounded-[16px] bg-white p-8 text-center">
                <ShieldAlert className="mb-3 size-9 text-[#52525B]" strokeWidth={1.6} />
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
                <div className="flex min-h-[38px] shrink-0 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <p className="text-[13px] font-normal text-[#52525B]">{statusLine}</p>

                  <div className="flex shrink-0 items-center gap-2 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={handleResetToDefault}
                      className="border-specular-neutral flex h-[38px] shrink-0 cursor-pointer items-center rounded-[8px] bg-white px-4 text-[13px] font-medium whitespace-nowrap text-[#18181B] transition-all hover:bg-zinc-50 active:scale-98"
                    >
                      Reset Default
                    </button>

                    <button
                      type="button"
                      disabled={saveMutation.isPending}
                      onClick={() => saveMutation.mutate(undefined)}
                      className="border-specular-primary flex h-[36px] shrink-0 cursor-pointer items-center gap-2 rounded-[8px] px-4 text-[13px] font-semibold whitespace-nowrap text-white shadow-sm transition-opacity hover:opacity-90 active:scale-98 disabled:opacity-60"
                      style={{
                        background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
                      }}
                    >
                      <Check className="h-4 w-4 text-white" />
                      <span>{saveMutation.isPending ? "Menyimpan..." : "Simpan Perubahan"}</span>
                    </button>
                  </div>
                </div>

                <MetodePembayaranSection
                  methods={resolvedMethods}
                  onToggleMethod={handleToggleMethod}
                  onOpenAddModal={() => setIsTambahMetodeOpen(true)}
                />

                <PajakAturanSection
                  taxRules={resolvedTaxRules}
                  taxPercent={taxPercentDisplay}
                  servicePercent={servicePercentDisplay}
                  onChangeRule={handleChangeTaxRule}
                />

                <RekeningGatewaySection
                  settlement={resolvedSettlement}
                  gateway={resolvedGateway}
                  onOpenUbahRekening={() => setIsUbahRekeningOpen(true)}
                  onOpenKelolaKey={() => setIsKelolaKeyOpen(true)}
                />
              </>
            )}
          </main>
        </div>
      </div>

      {isUbahRekeningOpen && (
        <UbahRekeningModal
          isOpen={isUbahRekeningOpen}
          onClose={() => setIsUbahRekeningOpen(false)}
          settlement={resolvedSettlement}
          onSave={handleSaveSettlement}
        />
      )}

      {isKelolaKeyOpen && (
        <KelolaKeyModal
          isOpen={isKelolaKeyOpen}
          onClose={() => setIsKelolaKeyOpen(false)}
          gateway={resolvedGateway}
          isTestingWebhook={testWebhookMutation.isPending}
          onTestWebhook={() => testWebhookMutation.mutate()}
        />
      )}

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
