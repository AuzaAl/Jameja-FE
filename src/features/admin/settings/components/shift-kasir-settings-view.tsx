"use client";

import { useState } from "react";
import { Check, RotateCcw, Wallet } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSession } from "@/features/auth/hooks";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { toastAction } from "@/lib/toast-action";
import { fetchOperationalSettings, updateOperationalSettings } from "../api";
import { SettingsPageShell } from "./settings-page-shell";

interface ShiftDraft {
  defaultOpeningCash: string;
  tolerance: string;
  autoLockMinutes: string;
  requireOpeningCash: boolean;
  requireBlindCount: boolean;
}

const DEFAULT_SHIFT_POLICY = {
  defaultOpeningCash: 500000,
  tolerance: 10000,
  autoLockMinutes: 10,
  requireOpeningCash: true,
  requireBlindCount: true,
};

export function ShiftKasirSettingsView() {
  const queryClient = useQueryClient();
  const { user, currentOutlet } = useSession();
  const canManageOutlets = user?.role === "admin";

  const [draftOverride, setDraftOverride] = useState<Partial<ShiftDraft>>({});

  const operationalQuery = useQuery({
    queryKey: queryKeys.settings.operational(),
    queryFn: fetchOperationalSettings,
    enabled: Boolean(currentOutlet?.id) && canManageOutlets,
  });

  const op = operationalQuery.data;
  const resolved: ShiftDraft = {
    defaultOpeningCash:
      draftOverride.defaultOpeningCash ??
      String(op?.default_opening_cash ?? DEFAULT_SHIFT_POLICY.defaultOpeningCash),
    tolerance:
      draftOverride.tolerance ??
      String(op?.cash_tolerance_amount ?? DEFAULT_SHIFT_POLICY.tolerance),
    autoLockMinutes:
      draftOverride.autoLockMinutes ??
      String(op?.auto_lock_minutes ?? DEFAULT_SHIFT_POLICY.autoLockMinutes),
    requireOpeningCash:
      draftOverride.requireOpeningCash ??
      op?.require_opening_cash ??
      DEFAULT_SHIFT_POLICY.requireOpeningCash,
    requireBlindCount:
      draftOverride.requireBlindCount ??
      op?.blind_cash_count ??
      DEFAULT_SHIFT_POLICY.requireBlindCount,
  };

  const saveMutation = useMutation({
    mutationFn: (payload: {
      default_opening_cash: number;
      cash_tolerance_amount: number;
      auto_lock_minutes: number;
      require_opening_cash: boolean;
      blind_cash_count: boolean;
    }) => updateOperationalSettings(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.settings.operational() });
      setDraftOverride({});
      toastAction("save", "Kebijakan shift & kasir berhasil disimpan");
    },
    onError: (err) => {
      toast.error(toApiError(err).message);
    },
  });

  const buildPayloadFromResolved = () => ({
    default_opening_cash: Math.max(0, Number(resolved.defaultOpeningCash) || 0),
    cash_tolerance_amount: Math.max(0, Number(resolved.tolerance) || 0),
    auto_lock_minutes: Math.min(240, Math.max(1, Number(resolved.autoLockMinutes) || 10)),
    require_opening_cash: resolved.requireOpeningCash,
    blind_cash_count: resolved.requireBlindCount,
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate(buildPayloadFromResolved());
  };

  const handleResetDefault = () => {
    setDraftOverride({
      defaultOpeningCash: String(DEFAULT_SHIFT_POLICY.defaultOpeningCash),
      tolerance: String(DEFAULT_SHIFT_POLICY.tolerance),
      autoLockMinutes: String(DEFAULT_SHIFT_POLICY.autoLockMinutes),
      requireOpeningCash: DEFAULT_SHIFT_POLICY.requireOpeningCash,
      requireBlindCount: DEFAULT_SHIFT_POLICY.requireBlindCount,
    });
    saveMutation.mutate({
      default_opening_cash: DEFAULT_SHIFT_POLICY.defaultOpeningCash,
      cash_tolerance_amount: DEFAULT_SHIFT_POLICY.tolerance,
      auto_lock_minutes: DEFAULT_SHIFT_POLICY.autoLockMinutes,
      require_opening_cash: DEFAULT_SHIFT_POLICY.requireOpeningCash,
      blind_cash_count: DEFAULT_SHIFT_POLICY.requireBlindCount,
    });
  };

  const openingCashPreview = `Rp ${Math.max(0, Number(resolved.defaultOpeningCash) || 0).toLocaleString("id-ID")}`;
  const tolerancePreview = `Rp ${Math.max(0, Number(resolved.tolerance) || 0).toLocaleString("id-ID")}`;

  return (
    <SettingsPageShell
      activeKey="shift"
      greeting="Aturan Shift & Kasir"
      restrictedDescription="Kebijakan kas awal dan auto-lock terminal hanya dapat diubah oleh Admin Outlet."
      contextNote={
        <span>
          Outlet aktif:{" "}
          <strong className="font-semibold text-[#09090B]">
            {currentOutlet?.name ?? "Jameja Outlet"}
          </strong>{" "}
          · Tersimpan ke pengaturan operasional outlet.
        </span>
      }
      actions={
        <>
          <button
            type="button"
            onClick={handleResetDefault}
            disabled={saveMutation.isPending}
            className="border-specular-neutral flex h-[36px] cursor-pointer items-center gap-1.5 rounded-[8px] bg-white px-3.5 text-[12.5px] font-medium text-[#18181B] transition-all hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none active:scale-98 disabled:opacity-50"
          >
            <RotateCcw className="size-3.5" />
            <span>Reset Default</span>
          </button>

          <button
            type="submit"
            form="shift-kasir-form"
            disabled={saveMutation.isPending}
            className="border-specular-primary flex h-[36px] cursor-pointer items-center gap-2 rounded-[8px] px-4 text-[13px] font-semibold text-white shadow-sm transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none active:scale-98 disabled:opacity-60"
            style={{
              background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
            }}
          >
            <Check className="size-4 text-white" />
            <span>{saveMutation.isPending ? "Menyimpan..." : "Simpan Kebijakan Shift"}</span>
          </button>
        </>
      }
    >
      {operationalQuery.isError && (
        <div className="rounded-[12px] border border-rose-200 bg-rose-50 px-4 py-3 text-[12.5px] text-rose-700">
          Gagal memuat kebijakan shift: {toApiError(operationalQuery.error).message}
        </div>
      )}

      <form
        id="shift-kasir-form"
        onSubmit={handleSave}
        className="border-specular-neutral flex w-full shrink-0 flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs"
      >
        <div className="flex min-h-[71px] items-center gap-3 px-5 py-4">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[#F4F4F5] text-[#09090B]">
            <Wallet className="size-4" />
          </div>
          <div>
            <h2 className="text-[16px] font-semibold tracking-tight text-[#09090B]">
              Kebijakan Laci Kas &amp; Shift
            </h2>
            <p className="mt-0.5 text-[12px] text-[#52525B] select-text">
              Standar modal awal kasir, batas wajar selisih tutup kas, dan kunci otomatis terminal
              POS.
            </p>
          </div>
        </div>

        <div className="h-[1px] w-full bg-[#E4E4E7]" />

        <div className="flex flex-col">
          {/* Row 1: Modal Awal Default */}
          <div className="flex min-h-[72px] flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-col gap-0.5 sm:max-w-[58%]">
              <Label htmlFor="defaultModal" className="text-[13.5px] font-semibold text-[#09090B]">
                Modal Awal Kasir Default
              </Label>
              <p className="text-[12px] font-normal text-[#52525B] select-text">
                Nilai rekomendasi saldo kas awal saat kasir membuka shift (aktif:{" "}
                <span className="font-semibold text-[#09090B] tabular-nums">
                  {openingCashPreview}
                </span>
                ).
              </p>
            </div>

            <div className="border-specular-neutral flex h-[38px] w-full shrink-0 items-center overflow-hidden rounded-[8px] bg-[#F8F8FA] focus-within:border-[#2563EB] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#2563EB]/20 sm:w-[260px]">
              <span className="flex h-full items-center border-r border-[#E4E4E7] bg-[#F4F4F5] px-3 text-[12px] font-semibold text-[#52525B]">
                Rp
              </span>
              <input
                id="defaultModal"
                type="number"
                min={0}
                step={1000}
                value={resolved.defaultOpeningCash}
                onChange={(e) =>
                  setDraftOverride((prev) => ({
                    ...prev,
                    defaultOpeningCash: e.target.value,
                  }))
                }
                className="h-full w-full bg-transparent px-3 text-right text-[13px] font-medium text-[#09090B] tabular-nums outline-none"
              />
            </div>
          </div>

          <div className="h-[1px] w-full bg-[#F4F4F5]" />

          {/* Row 2: Toleransi Selisih Kas */}
          <div className="flex min-h-[72px] flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-col gap-0.5 sm:max-w-[58%]">
              <Label htmlFor="tolerance" className="text-[13.5px] font-semibold text-[#09090B]">
                Toleransi Selisih Kas Tutup Shift
              </Label>
              <p className="text-[12px] font-normal text-[#52525B] select-text">
                Batas wajar selisih fisik vs sistem sebelum ditandai untuk audit Supervisor (
                <span className="font-semibold text-[#09090B] tabular-nums">
                  ± {tolerancePreview}
                </span>
                ).
              </p>
            </div>

            <div className="border-specular-neutral flex h-[38px] w-full shrink-0 items-center overflow-hidden rounded-[8px] bg-[#F8F8FA] focus-within:border-[#2563EB] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#2563EB]/20 sm:w-[260px]">
              <span className="flex h-full items-center border-r border-[#E4E4E7] bg-[#F4F4F5] px-3 text-[12px] font-semibold text-[#52525B]">
                Rp
              </span>
              <input
                id="tolerance"
                type="number"
                min={0}
                step={500}
                value={resolved.tolerance}
                onChange={(e) =>
                  setDraftOverride((prev) => ({ ...prev, tolerance: e.target.value }))
                }
                className="h-full w-full bg-transparent px-3 text-right text-[13px] font-medium text-[#09090B] tabular-nums outline-none"
              />
            </div>
          </div>

          <div className="h-[1px] w-full bg-[#F4F4F5]" />

          {/* Row 3: Auto-Lock Terminal Kasir */}
          <div className="flex min-h-[72px] flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-col gap-0.5 sm:max-w-[58%]">
              <Label htmlFor="autoLock" className="text-[13.5px] font-semibold text-[#09090B]">
                Auto-Lock Terminal Kasir
              </Label>
              <p className="text-[12px] font-normal text-[#52525B] select-text">
                Durasi jeda tanpa aktivitas sebelum layar kasir meminta PIN otorisasi ulang (1–240
                menit).
              </p>
            </div>

            <div className="border-specular-neutral flex h-[38px] w-full shrink-0 items-center overflow-hidden rounded-[8px] bg-[#F8F8FA] focus-within:border-[#2563EB] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#2563EB]/20 sm:w-[260px]">
              <input
                id="autoLock"
                type="number"
                min={1}
                max={240}
                value={resolved.autoLockMinutes}
                onChange={(e) =>
                  setDraftOverride((prev) => ({ ...prev, autoLockMinutes: e.target.value }))
                }
                className="h-full w-full bg-transparent px-3 text-right text-[13px] font-medium text-[#09090B] tabular-nums outline-none"
              />
              <span className="flex h-full items-center border-l border-[#E4E4E7] bg-[#F4F4F5] px-3 text-[12px] font-medium text-[#52525B]">
                menit
              </span>
            </div>
          </div>

          <div className="h-[1px] w-full bg-[#F4F4F5]" />

          {/* Row 4: Wajib Input Modal Awal */}
          <div className="flex min-h-[72px] items-center justify-between gap-4 px-5 py-4">
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <label
                htmlFor="shift-require-opening"
                className="cursor-pointer text-[13.5px] font-semibold text-[#09090B]"
              >
                Wajib Input Modal Awal Kasir
              </label>
              <p
                id="shift-require-opening-desc"
                className="text-[12px] font-normal text-[#52525B] select-text"
              >
                Kasir wajib mencatat saldo kas fisik laci sebelum dapat membuka atau memproses order
                POS.
              </p>
            </div>
            <Switch
              id="shift-require-opening"
              checked={resolved.requireOpeningCash}
              onCheckedChange={(val) =>
                setDraftOverride((prev) => ({ ...prev, requireOpeningCash: val }))
              }
              aria-describedby="shift-require-opening-desc"
            />
          </div>

          <div className="h-[1px] w-full bg-[#F4F4F5]" />

          {/* Row 5: Wajib Blind Count */}
          <div className="flex min-h-[72px] items-center justify-between gap-4 px-5 py-4">
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <label
                htmlFor="shift-blind-count"
                className="cursor-pointer text-[13.5px] font-semibold text-[#09090B]"
              >
                Wajib Blind Count saat Tutup Shift
              </label>
              <p
                id="shift-blind-count-desc"
                className="text-[12px] font-normal text-[#52525B] select-text"
              >
                Sembunyikan total kas ekspektasi sistem hingga kasir selesai menghitung uang fisik
                laci.
              </p>
            </div>
            <Switch
              id="shift-blind-count"
              checked={resolved.requireBlindCount}
              onCheckedChange={(val) =>
                setDraftOverride((prev) => ({ ...prev, requireBlindCount: val }))
              }
              aria-describedby="shift-blind-count-desc"
            />
          </div>
        </div>
      </form>
    </SettingsPageShell>
  );
}
