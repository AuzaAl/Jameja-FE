"use client";

import { useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { Check, ShieldAlert, Wallet } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AdminTopbar } from "@/features/admin/components/admin-topbar";
import { useSession } from "@/features/auth/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { toastAction } from "@/lib/toast-action";
import { fetchOperationalSettings, updateOperationalSettings } from "../api";

const SETTINGS_TABS: Array<{ label: string; href: Route; active?: boolean }> = [
  { label: "Sistem & Hardware", href: "/admin/settings" as Route },
  { label: "Outlet", href: "/admin/settings/outlet" as Route },
  { label: "Shift & Kasir", href: "/admin/settings/shift-kasir" as Route, active: true },
  { label: "Notifikasi", href: "/admin/settings/notifikasi" as Route },
  { label: "Hak Akses", href: "/admin/settings/roles" as Route },
];

interface ShiftDraft {
  defaultOpeningCash: string;
  tolerance: string;
  autoLockMinutes: string;
  requireOpeningCash: boolean;
  requireBlindCount: boolean;
}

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
      draftOverride.defaultOpeningCash ?? String(op?.default_opening_cash ?? 500000),
    tolerance: draftOverride.tolerance ?? String(op?.cash_tolerance_amount ?? 10000),
    autoLockMinutes: draftOverride.autoLockMinutes ?? String(op?.auto_lock_minutes ?? 10),
    requireOpeningCash: draftOverride.requireOpeningCash ?? op?.require_opening_cash ?? true,
    requireBlindCount: draftOverride.requireBlindCount ?? op?.blind_cash_count ?? true,
  };

  const saveMutation = useMutation({
    mutationFn: () =>
      updateOperationalSettings({
        default_opening_cash: Math.max(0, Number(resolved.defaultOpeningCash) || 0),
        cash_tolerance_amount: Math.max(0, Number(resolved.tolerance) || 0),
        auto_lock_minutes: Math.min(240, Math.max(1, Number(resolved.autoLockMinutes) || 10)),
        require_opening_cash: resolved.requireOpeningCash,
        blind_cash_count: resolved.requireBlindCount,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.settings.operational() });
      setDraftOverride({});
      toastAction("save", "Kebijakan shift & kasir berhasil disimpan");
    },
    onError: (err) => {
      toast.error(toApiError(err).message);
    },
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate();
  };

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      <AdminTopbar greeting="Aturan Shift & Kasir" />

      <div className="flex flex-1 flex-col overflow-hidden px-3.5 pb-3.5">
        <main className="border-specular-neutral flex flex-1 flex-col gap-4 overflow-y-auto rounded-[16px] bg-[#F5F6F8] p-4 lg:p-5">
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
                Kebijakan kas awal dan auto-lock terminal hanya dapat diubah oleh Admin Outlet.
              </p>
              <Link
                href="/admin"
                className="border-specular-primary mt-4 inline-flex h-9 items-center rounded-[8px] bg-[#09090B] px-4 text-[12.5px] font-semibold text-white"
              >
                Kembali ke Dashboard
              </Link>
            </div>
          ) : (
            <form
              onSubmit={handleSave}
              className="border-specular-neutral flex max-w-2xl flex-col gap-5 rounded-2xl bg-white p-6 shadow-2xs"
            >
              <div className="flex items-center gap-2.5 border-b border-zinc-100 pb-4">
                <div className="flex size-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-900">
                  <Wallet className="size-4" />
                </div>
                <div>
                  <h2 className="text-[15px] font-semibold text-[#09090B]">
                    Kebijakan Laci Kas &amp; Shift
                  </h2>
                  <p className="text-[12px] text-[#71717A]">
                    Standar modal awal kasir, batas selisih kas, dan keamanan terminal POS.
                  </p>
                </div>
              </div>

              {operationalQuery.isError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {toApiError(operationalQuery.error).message}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="defaultModal">Modal Awal Default (Rp)</Label>
                  <Input
                    id="defaultModal"
                    type="number"
                    min={0}
                    value={resolved.defaultOpeningCash}
                    onChange={(e) =>
                      setDraftOverride((prev) => ({
                        ...prev,
                        defaultOpeningCash: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="tolerance">Toleransi Selisih Kas (Rp)</Label>
                  <Input
                    id="tolerance"
                    type="number"
                    min={0}
                    value={resolved.tolerance}
                    onChange={(e) =>
                      setDraftOverride((prev) => ({ ...prev, tolerance: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="autoLock">Auto-Lock Terminal Kasir (Menit Idle)</Label>
                <Input
                  id="autoLock"
                  type="number"
                  min={1}
                  max={240}
                  value={resolved.autoLockMinutes}
                  onChange={(e) =>
                    setDraftOverride((prev) => ({ ...prev, autoLockMinutes: e.target.value }))
                  }
                  className="max-w-[200px]"
                />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50/70 p-4">
                <div>
                  <p className="text-[13px] font-medium text-[#09090B]">
                    Wajib Input Modal Awal Kasir
                  </p>
                  <p className="text-[12px] text-[#71717A]">
                    Kasir harus mencatat saldo kas fisik sebelum dapat membuka transaksi POS.
                  </p>
                </div>
                <Switch
                  checked={resolved.requireOpeningCash}
                  onCheckedChange={(val) =>
                    setDraftOverride((prev) => ({ ...prev, requireOpeningCash: val }))
                  }
                />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50/70 p-4">
                <div>
                  <p className="text-[13px] font-medium text-[#09090B]">
                    Wajib Blind Count saat Tutup Shift
                  </p>
                  <p className="text-[12px] text-[#71717A]">
                    Kasir harus menghitung uang fisik sebelum melihat total ekspektasi sistem.
                  </p>
                </div>
                <Switch
                  checked={resolved.requireBlindCount}
                  onCheckedChange={(val) =>
                    setDraftOverride((prev) => ({ ...prev, requireBlindCount: val }))
                  }
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-[#71717A]">Tersimpan di pengaturan outlet aktif</span>
                <Button type="submit" disabled={saveMutation.isPending} className="gap-1.5">
                  <Check className="size-4" />
                  <span>{saveMutation.isPending ? "Menyimpan..." : "Simpan Kebijakan Shift"}</span>
                </Button>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
