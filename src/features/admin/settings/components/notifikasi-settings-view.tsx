"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Check, Minus, Plus, RotateCcw, Volume2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useSession } from "@/features/auth/hooks";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui-store";
import { fetchOperationalSettings, updateOperationalSettings } from "../api";
import type { NotificationPreferences } from "../types";
import { SettingsPageShell } from "./settings-page-shell";

interface NotificationFormState extends NotificationPreferences {
  kdsSound: boolean;
}

const DEFAULT_OUTLET_PREFS: NotificationPreferences = {
  lowStock: true,
  lowStockThreshold: 5,
  voidAlert: true,
  dailyDigest: false,
  digestChannel: "in-app",
};

const emptySubscribe = () => () => {};

function playKdsTestChime(): boolean {
  if (typeof window === "undefined") return false;
  const AudioCtx = window.AudioContext;
  if (!AudioCtx) return false;
  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const tones = [
      { freq: 880, start: now, duration: 0.12 },
      { freq: 1174.66, start: now + 0.11, duration: 0.18 },
    ];
    for (const tone of tones) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(tone.freq, tone.start);
      gain.gain.setValueAtTime(0.001, tone.start);
      gain.gain.exponentialRampToValueAtTime(0.14, tone.start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, tone.start + tone.duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(tone.start);
      osc.stop(tone.start + tone.duration + 0.02);
    }
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 450);
    return true;
  } catch {
    return false;
  }
}

export function NotifikasiSettingsView() {
  const queryClient = useQueryClient();
  const { user, currentOutlet } = useSession();
  const canManageOutlets = user?.role === "admin";
  const kitchenSoundEnabled = useUiStore((s) => s.kitchenSoundEnabled);
  const setKitchenSoundEnabled = useUiStore((s) => s.setKitchenSoundEnabled);

  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const operationalQuery = useQuery({
    queryKey: queryKeys.settings.operational(),
    queryFn: fetchOperationalSettings,
    enabled: Boolean(currentOutlet?.id) && canManageOutlets,
  });

  const savedState = useMemo<NotificationFormState>(() => {
    const serverPrefs = operationalQuery.data?.notification_preferences;
    return {
      lowStock: serverPrefs?.lowStock ?? DEFAULT_OUTLET_PREFS.lowStock,
      lowStockThreshold: serverPrefs?.lowStockThreshold ?? DEFAULT_OUTLET_PREFS.lowStockThreshold,
      voidAlert: serverPrefs?.voidAlert ?? DEFAULT_OUTLET_PREFS.voidAlert,
      dailyDigest: serverPrefs?.dailyDigest ?? DEFAULT_OUTLET_PREFS.dailyDigest,
      digestChannel: serverPrefs?.digestChannel === "in-app-email" ? "in-app-email" : "in-app",
      kdsSound: isHydrated ? kitchenSoundEnabled : true,
    };
  }, [operationalQuery.data?.notification_preferences, isHydrated, kitchenSoundEnabled]);

  const [pendingDraft, setPendingDraft] = useState<NotificationFormState | null>(null);
  const [lastSavedLabel, setLastSavedLabel] = useState<string | null>(null);
  const draft = pendingDraft ?? savedState;

  const setDraft = useCallback(
    (updater: (prev: NotificationFormState) => NotificationFormState) => {
      setPendingDraft((prev) => updater(prev ?? savedState));
    },
    [savedState],
  );

  const isDirty = useMemo(
    () =>
      draft.kdsSound !== savedState.kdsSound ||
      draft.lowStock !== savedState.lowStock ||
      draft.lowStockThreshold !== savedState.lowStockThreshold ||
      draft.voidAlert !== savedState.voidAlert ||
      draft.dailyDigest !== savedState.dailyDigest ||
      draft.digestChannel !== savedState.digestChannel,
    [draft, savedState],
  );

  const saveMutation = useMutation({
    mutationFn: async (nextState: NotificationFormState) => {
      setKitchenSoundEnabled(nextState.kdsSound);
      if (canManageOutlets) {
        await updateOperationalSettings({
          notification_preferences: {
            lowStock: nextState.lowStock,
            lowStockThreshold: nextState.lowStockThreshold,
            voidAlert: nextState.voidAlert,
            dailyDigest: nextState.dailyDigest,
            digestChannel: nextState.digestChannel,
          },
        });
      }
      return nextState;
    },
    onSuccess: () => {
      setPendingDraft(null);
      setLastSavedLabel(
        new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      );
      void queryClient.invalidateQueries({ queryKey: queryKeys.settings.operational() });
      toast.success("Preferensi notifikasi berhasil disimpan ke server.");
    },
    onError: (err) => {
      toast.error(toApiError(err).message);
    },
  });

  const handleSave = useCallback(() => {
    saveMutation.mutate(draft);
  }, [draft, saveMutation]);

  const handleReset = () => {
    saveMutation.mutate({
      ...DEFAULT_OUTLET_PREFS,
      kdsSound: true,
    });
  };

  const handleTestSound = () => {
    if (!draft.kdsSound) {
      toast.info("Aktifkan suara KDS & BDS terlebih dahulu untuk menguji nada.");
      return;
    }
    const played = playKdsTestChime();
    if (played) {
      toast.info("Nada peringatan KDS diputar pada speaker terminal ini.");
    } else {
      toast.error("Browser memblokir pemutaran audio otomatis atau AudioContext tidak tersedia.");
    }
  };

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (isDirty && !saveMutation.isPending) {
          handleSave();
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDirty, handleSave, saveMutation.isPending]);

  const outletName = currentOutlet?.name ?? "Outlet";

  return (
    <SettingsPageShell
      activeKey="notifications"
      greeting="Preferensi Notifikasi"
      allowSupervisor={true}
      contextNote={
        <span>
          Outlet aktif: <strong className="font-semibold text-[#09090B]">{outletName}</strong> ·
          Audio KDS berlaku di terminal ini, aturan operasional tersimpan di server outlet.
        </span>
      }
      statusBadge={
        <div role="status" aria-live="polite">
          {isDirty ? (
            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#52525B]">
              <span className="size-1.5 rounded-full bg-[#F59E0B]" />
              Perubahan belum disimpan
            </span>
          ) : lastSavedLabel ? (
            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#52525B]">
              <span className="size-1.5 rounded-full bg-[#059669]" />
              Tersimpan · <span className="tabular-nums">{lastSavedLabel}</span>
            </span>
          ) : null}
        </div>
      }
      actions={
        <>
          <button
            type="button"
            disabled={saveMutation.isPending}
            onClick={handleReset}
            className="border-specular-neutral flex h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[8px] bg-white px-3.5 text-[12.5px] font-medium whitespace-nowrap text-[#18181B] transition-all hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none active:scale-98 disabled:opacity-50"
          >
            <RotateCcw className="size-3.5 text-[#52525B]" />
            <span>Reset Default</span>
          </button>

          <button
            type="button"
            disabled={saveMutation.isPending}
            onClick={handleSave}
            className="border-specular-primary flex h-[36px] shrink-0 cursor-pointer items-center gap-2 rounded-[8px] px-4 text-[13px] font-semibold whitespace-nowrap text-white shadow-sm transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none active:scale-98 disabled:opacity-60"
            style={{
              background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
            }}
          >
            <Check className="size-4 text-white" />
            <span>{saveMutation.isPending ? "Menyimpan..." : "Simpan Preferensi"}</span>
          </button>
        </>
      }
    >
      <section className="border-specular-neutral flex w-full shrink-0 flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs">
        <div className="flex min-h-[71px] flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-[#09090B]">
              Peringatan Terminal &amp; Layar KDS
            </h2>
            <p className="mt-0.5 text-[12px] text-[#52525B] select-text">
              Pengaturan audio real-time yang tersimpan langsung untuk perangkat dapur dan bar ini.
            </p>
          </div>

          <Button
            type="button"
            variant="secondary-action"
            size="action"
            onClick={handleTestSound}
            className="h-[36px] shrink-0 self-start px-3.5 text-[12px] whitespace-nowrap sm:self-auto"
          >
            <Volume2 className="size-3.5 text-[#18181B]" />
            <span>Tes Suara KDS</span>
          </Button>
        </div>

        <div className="h-[1px] w-full bg-[#E4E4E7]" />

        <div className="flex min-h-[72px] items-center justify-between gap-4 px-5 py-4">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <label
              htmlFor="pref-kds-sound"
              className="cursor-pointer text-[13.5px] font-semibold text-[#09090B]"
            >
              Suara Pesanan Baru di KDS &amp; BDS
            </label>
            <p
              id="pref-kds-sound-desc"
              className="text-[12px] leading-relaxed text-[#52525B] select-text"
            >
              Putar nada peringatan di terminal dapur dan bar setiap kali pesanan baru masuk.
            </p>
          </div>

          <Switch
            id="pref-kds-sound"
            checked={draft.kdsSound}
            onCheckedChange={(checked) => setDraft((prev) => ({ ...prev, kdsSound: checked }))}
            aria-describedby="pref-kds-sound-desc"
          />
        </div>
      </section>

      <section className="border-specular-neutral flex w-full shrink-0 flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs">
        <div className="flex min-h-[71px] flex-col justify-center px-5 py-4">
          <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-[#09090B]">
            Aturan Peringatan Operasional Outlet
          </h2>
          <p className="mt-0.5 text-[12px] text-[#52525B] select-text">
            Kebijakan notifikasi real-time dan email alert untuk stok menipis, void/diskon khusus,
            dan ringkasan tutup shift.
          </p>
        </div>

        <div className="h-[1px] w-full bg-[#E4E4E7]" />

        <div className="flex flex-col">
          <div className="flex flex-col gap-3 px-5 py-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <label
                  htmlFor="pref-low-stock"
                  className="cursor-pointer text-[13.5px] font-semibold text-[#09090B]"
                >
                  Alert Menu Hampir Habis
                </label>
                <p
                  id="pref-low-stock-desc"
                  className="text-[12px] leading-relaxed text-[#52525B] select-text"
                >
                  Tampilkan notifikasi ke admin dan kasir saat stok menu tersisa ≤{" "}
                  <span className="font-semibold text-[#09090B] tabular-nums">
                    {draft.lowStockThreshold}
                  </span>{" "}
                  porsi.
                </p>
              </div>

              <Switch
                id="pref-low-stock"
                disabled={!canManageOutlets}
                checked={draft.lowStock}
                onCheckedChange={(checked) => setDraft((prev) => ({ ...prev, lowStock: checked }))}
                aria-describedby="pref-low-stock-desc"
              />
            </div>

            {draft.lowStock && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-[#F8F8FA] px-3.5 py-2.5">
                <span className="text-[12px] font-medium text-[#52525B]">
                  Ambang batas peringatan stok menipis
                </span>
                <div className="border-specular-neutral inline-flex h-[30px] items-center gap-1 rounded-full bg-[#F4F4F6] p-0.5 select-none">
                  <button
                    type="button"
                    disabled={!canManageOutlets}
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        lowStockThreshold: Math.max(1, prev.lowStockThreshold - 1),
                      }))
                    }
                    aria-label="Kurangi batas stok"
                    className="flex size-6 cursor-pointer items-center justify-center rounded-full text-[#52525B] transition-colors hover:bg-white hover:text-[#09090B] focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none disabled:opacity-40"
                  >
                    <Minus className="size-3" />
                  </button>
                  <span className="min-w-[64px] text-center text-[12px] font-semibold text-[#09090B] tabular-nums">
                    {draft.lowStockThreshold} porsi
                  </span>
                  <button
                    type="button"
                    disabled={!canManageOutlets}
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        lowStockThreshold: Math.min(50, prev.lowStockThreshold + 1),
                      }))
                    }
                    aria-label="Tambah batas stok"
                    className="flex size-6 cursor-pointer items-center justify-center rounded-full text-[#52525B] transition-colors hover:bg-white hover:text-[#09090B] focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none disabled:opacity-40"
                  >
                    <Plus className="size-3" />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="h-[1px] w-full bg-[#F4F4F5]" />

          <div className="flex flex-col gap-3 px-5 py-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <label
                  htmlFor="pref-void-alert"
                  className="cursor-pointer text-[13.5px] font-semibold text-[#09090B]"
                >
                  Notifikasi Void &amp; Diskon Khusus
                </label>
                <p
                  id="pref-void-alert-desc"
                  className="text-[12px] leading-relaxed text-[#52525B] select-text"
                >
                  Kirim peringatan dan email audit ke Supervisor dan Admin saat ada pembatalan item
                  atau void nota.
                </p>
              </div>

              <Switch
                id="pref-void-alert"
                disabled={!canManageOutlets}
                checked={draft.voidAlert}
                onCheckedChange={(checked) => setDraft((prev) => ({ ...prev, voidAlert: checked }))}
                aria-describedby="pref-void-alert-desc"
              />
            </div>

            {!draft.voidAlert && (
              <div className="flex items-start gap-2 rounded-[10px] border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2.5 text-[12px] text-[#52525B] select-text">
                <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-[#D97706]" />
                <span>
                  Peringatan instan nonaktif — pembatalan item dan diskon khusus tidak memicu email
                  alert (riwayat tetap dicatat di log audit).
                </span>
              </div>
            )}
          </div>

          <div className="h-[1px] w-full bg-[#F4F4F5]" />

          <div className="flex flex-col gap-3 px-5 py-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <label
                  htmlFor="pref-daily-digest"
                  className="cursor-pointer text-[13.5px] font-semibold text-[#09090B]"
                >
                  Ringkasan Tutup Shift &amp; Digest Harian
                </label>
                <p
                  id="pref-daily-digest-desc"
                  className="text-[12px] leading-relaxed text-[#52525B] select-text"
                >
                  Kirim rekap otomatis omset harian dan rekonsiliasi selisih kas ke Admin saat tutup
                  shift dan setiap akhir hari (22:30 WIB).
                </p>
              </div>

              <Switch
                id="pref-daily-digest"
                disabled={!canManageOutlets}
                checked={draft.dailyDigest}
                onCheckedChange={(checked) =>
                  setDraft((prev) => ({ ...prev, dailyDigest: checked }))
                }
                aria-describedby="pref-daily-digest-desc"
              />
            </div>

            {draft.dailyDigest && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-[#F8F8FA] px-3.5 py-2.5">
                <span className="text-[12px] font-medium text-[#52525B]">
                  Saluran pengiriman ringkasan
                </span>
                <div
                  role="radiogroup"
                  aria-label="Saluran pengiriman ringkasan tutup shift"
                  className="inline-flex items-center gap-1 rounded-[8px] bg-[#F4F4F5] p-[3px] select-none"
                >
                  {(
                    [
                      { id: "in-app", label: "Dashboard Admin" },
                      { id: "in-app-email", label: "Dashboard + Email Outlet" },
                    ] as const
                  ).map((opt) => {
                    const active = draft.digestChannel === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        disabled={!canManageOutlets}
                        aria-checked={active}
                        onClick={() => setDraft((prev) => ({ ...prev, digestChannel: opt.id }))}
                        className={cn(
                          "h-[28px] cursor-pointer rounded-[6px] px-2.5 text-[12px] whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none disabled:opacity-50",
                          active
                            ? "border-specular-neutral bg-white font-semibold text-[#09090B] shadow-2xs"
                            : "font-medium text-[#52525B] hover:text-[#09090B]",
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </SettingsPageShell>
  );
}
