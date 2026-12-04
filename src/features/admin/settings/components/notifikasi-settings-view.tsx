"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import type { Route } from "next";
import { AlertTriangle, Bell, Check, Minus, Plus, RotateCcw, Volume2 } from "lucide-react";
import { toast } from "sonner";
import { AdminTopbar } from "@/features/admin/components/admin-topbar";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui-store";

const STORAGE_KEY = "jameja-admin-notification-prefs";

type DigestChannel = "in-app" | "in-app-email";

interface OutletNotificationPrefs {
  lowStock: boolean;
  lowStockThreshold: number;
  voidAlert: boolean;
  dailyDigest: boolean;
  digestChannel: DigestChannel;
}

interface NotificationFormState extends OutletNotificationPrefs {
  kdsSound: boolean;
}

const DEFAULT_OUTLET_PREFS: OutletNotificationPrefs = {
  lowStock: true,
  lowStockThreshold: 5,
  voidAlert: true,
  dailyDigest: false,
  digestChannel: "in-app",
};

const SETTINGS_NAV_LINKS: Array<{ label: string; href: Route; active?: boolean }> = [
  { label: "Sistem & Hardware", href: "/admin/settings" as Route },
  { label: "Outlet", href: "/admin/settings/outlet" as Route },
  { label: "Shift & Kasir", href: "/admin/settings/shift-kasir" as Route },
  { label: "Notifikasi", href: "/admin/settings/notifikasi" as Route, active: true },
  { label: "Hak Akses", href: "/admin/settings/roles" as Route },
];

const DEFAULT_OUTLET_PREFS_JSON = JSON.stringify(DEFAULT_OUTLET_PREFS);
const PREFS_CHANGE_EVENT = "jameja-admin-notification-prefs-change";
const emptySubscribe = () => () => {};

function subscribeOutletPrefs(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(PREFS_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(PREFS_CHANGE_EVENT, callback);
  };
}

function getClientOutletPrefsJson(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? DEFAULT_OUTLET_PREFS_JSON;
  } catch {
    return DEFAULT_OUTLET_PREFS_JSON;
  }
}

function getServerOutletPrefsJson(): string {
  return DEFAULT_OUTLET_PREFS_JSON;
}

function parseOutletPrefsJson(raw: string): OutletNotificationPrefs {
  try {
    const parsed = JSON.parse(raw) as Partial<OutletNotificationPrefs>;
    const threshold =
      typeof parsed.lowStockThreshold === "number" && Number.isFinite(parsed.lowStockThreshold)
        ? Math.min(50, Math.max(1, Math.round(parsed.lowStockThreshold)))
        : DEFAULT_OUTLET_PREFS.lowStockThreshold;
    return {
      lowStock: typeof parsed.lowStock === "boolean" ? parsed.lowStock : true,
      lowStockThreshold: threshold,
      voidAlert: typeof parsed.voidAlert === "boolean" ? parsed.voidAlert : true,
      dailyDigest: typeof parsed.dailyDigest === "boolean" ? parsed.dailyDigest : false,
      digestChannel: parsed.digestChannel === "in-app-email" ? "in-app-email" : "in-app",
    };
  } catch {
    return DEFAULT_OUTLET_PREFS;
  }
}

/** Plays a crisp two-tone chime via Web Audio API so staff can verify terminal speaker volume. */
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
  const kitchenSoundEnabled = useUiStore((s) => s.kitchenSoundEnabled);
  const setKitchenSoundEnabled = useUiStore((s) => s.setKitchenSoundEnabled);

  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const storedJson = useSyncExternalStore(
    subscribeOutletPrefs,
    getClientOutletPrefsJson,
    getServerOutletPrefsJson,
  );

  const savedState = useMemo<NotificationFormState>(
    () => ({
      ...parseOutletPrefsJson(storedJson),
      kdsSound: isHydrated ? kitchenSoundEnabled : true,
    }),
    [storedJson, isHydrated, kitchenSoundEnabled],
  );

  const [pendingDraft, setPendingDraft] = useState<NotificationFormState | null>(null);
  const [lastSavedLabel, setLastSavedLabel] = useState<string | null>(null);
  const activeNavRef = useRef<HTMLAnchorElement>(null);
  const draft = pendingDraft ?? savedState;

  useEffect(() => {
    activeNavRef.current?.scrollIntoView({ block: "nearest", inline: "center" });
  }, []);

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

  const commitPreferences = useCallback(
    (nextState: NotificationFormState, toastMessage: string) => {
      setKitchenSoundEnabled(nextState.kdsSound);
      try {
        const outletPayload: OutletNotificationPrefs = {
          lowStock: nextState.lowStock,
          lowStockThreshold: nextState.lowStockThreshold,
          voidAlert: nextState.voidAlert,
          dailyDigest: nextState.dailyDigest,
          digestChannel: nextState.digestChannel,
        };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(outletPayload));
        window.dispatchEvent(new Event(PREFS_CHANGE_EVENT));
      } catch {
        toast.error("Gagal menyimpan ke penyimpanan lokal browser.");
        return;
      }
      setPendingDraft(null);
      setLastSavedLabel(
        new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      );
      toast.success(toastMessage);
    },
    [setKitchenSoundEnabled],
  );

  const handleSave = () => {
    commitPreferences(draft, "Preferensi notifikasi berhasil disimpan.");
  };

  const handleReset = () => {
    const defaults: NotificationFormState = {
      ...DEFAULT_OUTLET_PREFS,
      kdsSound: true,
    };
    commitPreferences(defaults, "Preferensi notifikasi dikembalikan ke standar awal.");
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
        if (isDirty) {
          commitPreferences(draft, "Preferensi notifikasi berhasil disimpan.");
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDirty, draft, commitPreferences]);

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
      <AdminTopbar greeting="Preferensi Notifikasi" />

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-3 pb-3 sm:px-3.5 sm:pb-3.5">
        <main className="border-specular-neutral relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto rounded-[16px] bg-[#F8F8FA] p-4 lg:p-5">
          {/* Settings Sub-Navigation + Action Strip */}
          <div className="flex shrink-0 flex-col gap-3">
            <nav
              aria-label="Sub-halaman Pengaturan Sistem"
              className="flex max-w-full [scrollbar-width:none] items-center gap-1 self-start overflow-x-auto rounded-[10px] bg-[#F4F4F5] p-[3px] select-none [&::-webkit-scrollbar]:hidden"
            >
              {SETTINGS_NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  ref={item.active ? activeNavRef : undefined}
                  href={item.href}
                  aria-current={item.active ? "page" : undefined}
                  className={cn(
                    "inline-flex h-[30px] shrink-0 items-center rounded-[8px] px-3 text-[12px] whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none",
                    item.active
                      ? "border-specular-neutral bg-white font-semibold text-[#09090B] shadow-2xs"
                      : "font-medium text-[#64748B] hover:text-[#09090B]",
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="flex min-h-[44px] flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div role="status" aria-live="polite" className="flex flex-wrap items-center gap-2">
                {isDirty ? (
                  <span className="border-specular-status inline-flex items-center rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-semibold text-[#92400E] [--specular-color:#F59E0B]">
                    Perubahan belum disimpan
                  </span>
                ) : lastSavedLabel ? (
                  <span className="border-specular-status inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#065F46] [--specular-color:#10B981]">
                    <Check className="size-3" />
                    Tersimpan · <span className="tabular-nums">{lastSavedLabel}</span>
                  </span>
                ) : null}
                <p className="text-[12px] text-[#71717A]">
                  Outlet aktif: Senopati #01 · Audio KDS berlaku di terminal ini, aturan outlet
                  berlaku lintas kasir.
                </p>
              </div>

              <div className="flex w-full shrink-0 flex-col-reverse gap-2 sm:w-auto sm:flex-row sm:items-center">
                <Button
                  type="button"
                  variant="secondary-action"
                  size="action"
                  onClick={handleReset}
                  className="h-[44px] w-full px-3.5 text-[12px] sm:h-[38px] sm:w-auto"
                >
                  <RotateCcw className="size-3.5 text-[#4D4D57]" />
                  <span>Reset Default</span>
                </Button>

                <Button
                  type="button"
                  variant="obsidian"
                  onClick={handleSave}
                  className="h-[44px] w-full rounded-[10px] px-4 text-[14px] font-semibold select-none sm:w-auto"
                >
                  <Check className="size-4 text-white" />
                  <span>Simpan Preferensi</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Section 1: Peringatan Terminal & Layar KDS (Per-Device) */}
          <section className="border-specular-neutral flex w-full shrink-0 flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs">
            <div className="flex min-h-[71px] flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[#F4F4F5] text-[#09090B]">
                  <Volume2 className="size-4" />
                </div>
                <div>
                  <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-[#09090B]">
                    Peringatan Terminal &amp; Layar KDS
                  </h2>
                  <p className="mt-0.5 text-[12px] text-[#71717A]">
                    Pengaturan audio real-time yang tersimpan langsung untuk perangkat ini.
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="secondary-action"
                size="action"
                onClick={handleTestSound}
                className="h-[44px] shrink-0 self-start px-3.5 text-[12px] sm:h-[36px] sm:self-auto"
              >
                <Volume2 className="size-3.5 text-[#18181B]" />
                <span>Tes Suara KDS</span>
              </Button>
            </div>

            <div className="h-[1px] w-full bg-[#E4E4E7]" />

            <div className="flex min-h-[72px] items-center justify-between gap-4 px-5 py-4">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <label
                    htmlFor="pref-kds-sound"
                    className="cursor-pointer text-[14px] font-semibold text-[#09090B]"
                  >
                    Suara Pesanan Baru di KDS &amp; BDS
                  </label>
                  <span className="rounded-full bg-[#F4F4F6] px-2 py-0.5 text-[11px] font-semibold text-[#4D4D57]">
                    Terminal Ini · Dapur/Bar
                  </span>
                </div>
                <p id="pref-kds-sound-desc" className="text-[12px] leading-relaxed text-[#71717A]">
                  Putar nada peringatan setiap kali pesanan baru masuk ke layar dapur atau bar.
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

          {/* Section 2: Aturan Notifikasi Operasional Outlet */}
          <section className="border-specular-neutral flex w-full shrink-0 flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs">
            <div className="flex min-h-[71px] items-center gap-3 px-5 py-4">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[#F4F4F5] text-[#09090B]">
                <Bell className="size-4" />
              </div>
              <div>
                <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-[#09090B]">
                  Aturan Peringatan Operasional Outlet
                </h2>
                <p className="mt-0.5 text-[12px] text-[#71717A]">
                  Kebijakan notifikasi real-time untuk stok menu, otorisasi transaksi, dan rekap
                  tutup shift.
                </p>
              </div>
            </div>

            <div className="h-[1px] w-full bg-[#E4E4E7]" />

            <div className="flex flex-col">
              {/* Row 1: Low Stock Alert */}
              <div className="flex flex-col gap-3 px-5 py-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <label
                        htmlFor="pref-low-stock"
                        className="cursor-pointer text-[14px] font-semibold text-[#09090B]"
                      >
                        Alert Menu Hampir Habis
                      </label>
                      <span className="rounded-full bg-[#F4F4F6] px-2 py-0.5 text-[11px] font-semibold text-[#4D4D57]">
                        Admin · Kasir
                      </span>
                    </div>
                    <p
                      id="pref-low-stock-desc"
                      className="text-[12px] leading-relaxed text-[#71717A]"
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
                    checked={draft.lowStock}
                    onCheckedChange={(checked) =>
                      setDraft((prev) => ({ ...prev, lowStock: checked }))
                    }
                    aria-describedby="pref-low-stock-desc"
                  />
                </div>

                {draft.lowStock && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-[#F8F8FA] px-3.5 py-2.5">
                    <span className="text-[12px] font-medium text-[#4D4D57]">
                      Ambang batas peringatan stok menipis
                    </span>
                    <div className="border-specular-neutral inline-flex h-[30px] items-center gap-1 rounded-full bg-[#F4F4F6] p-0.5 select-none">
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            lowStockThreshold: Math.max(1, prev.lowStockThreshold - 1),
                          }))
                        }
                        aria-label="Kurangi batas stok"
                        className="flex size-6 cursor-pointer items-center justify-center rounded-full text-[#4D4D57] transition-colors hover:bg-white hover:text-[#09090B] focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none"
                      >
                        <Minus className="size-3" />
                      </button>
                      <span className="min-w-[64px] text-center text-[12px] font-semibold text-[#09090B] tabular-nums">
                        {draft.lowStockThreshold} porsi
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            lowStockThreshold: Math.min(50, prev.lowStockThreshold + 1),
                          }))
                        }
                        aria-label="Tambah batas stok"
                        className="flex size-6 cursor-pointer items-center justify-center rounded-full text-[#4D4D57] transition-colors hover:bg-white hover:text-[#09090B] focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none"
                      >
                        <Plus className="size-3" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="h-[1px] w-full bg-[#F4F4F5]" />

              {/* Row 2: Void & Discount Alert */}
              <div className="flex flex-col gap-3 px-5 py-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <label
                        htmlFor="pref-void-alert"
                        className="cursor-pointer text-[14px] font-semibold text-[#09090B]"
                      >
                        Notifikasi Void &amp; Diskon Khusus
                      </label>
                      <span className="rounded-full bg-[#F4F4F6] px-2 py-0.5 text-[11px] font-semibold text-[#4D4D57]">
                        Admin · Audit Sensitif
                      </span>
                    </div>
                    <p
                      id="pref-void-alert-desc"
                      className="text-[12px] leading-relaxed text-[#71717A]"
                    >
                      Kirim peringatan instan ke penanggung jawab outlet saat ada pembatalan item,
                      void nota, atau diskon di atas batas kasir.
                    </p>
                  </div>

                  <Switch
                    id="pref-void-alert"
                    checked={draft.voidAlert}
                    onCheckedChange={(checked) =>
                      setDraft((prev) => ({ ...prev, voidAlert: checked }))
                    }
                    aria-describedby="pref-void-alert-desc"
                  />
                </div>

                {!draft.voidAlert && (
                  <div className="border-specular-status flex items-start gap-2 rounded-[10px] bg-[#FEF3C7] px-3.5 py-2.5 text-[12px] text-[#92400E] [--specular-color:#F59E0B]">
                    <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                    <span>
                      Peringatan instan nonaktif — pembatalan item dan diskon khusus tidak akan
                      memicu alert real-time (riwayat tetap dicatat di log audit).
                    </span>
                  </div>
                )}
              </div>

              <div className="h-[1px] w-full bg-[#F4F4F5]" />

              {/* Row 3: Daily Shift Digest */}
              <div className="flex flex-col gap-3 px-5 py-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <label
                        htmlFor="pref-daily-digest"
                        className="cursor-pointer text-[14px] font-semibold text-[#09090B]"
                      >
                        Ringkasan Tutup Shift Harian
                      </label>
                      <span className="rounded-full bg-[#F4F4F6] px-2 py-0.5 text-[11px] font-semibold text-[#4D4D57]">
                        Admin · Rekonsiliasi Kas
                      </span>
                    </div>
                    <p
                      id="pref-daily-digest-desc"
                      className="text-[12px] leading-relaxed text-[#71717A]"
                    >
                      Rekap otomatis omset harian dan selisih kas setelah seluruh kasir menutup
                      shift.
                    </p>
                  </div>

                  <Switch
                    id="pref-daily-digest"
                    checked={draft.dailyDigest}
                    onCheckedChange={(checked) =>
                      setDraft((prev) => ({ ...prev, dailyDigest: checked }))
                    }
                    aria-describedby="pref-daily-digest-desc"
                  />
                </div>

                {draft.dailyDigest && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-[#F8F8FA] px-3.5 py-2.5">
                    <span className="text-[12px] font-medium text-[#4D4D57]">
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
                            aria-checked={active}
                            onClick={() => setDraft((prev) => ({ ...prev, digestChannel: opt.id }))}
                            className={cn(
                              "h-[28px] cursor-pointer rounded-[6px] px-2.5 text-[12px] transition-colors focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none",
                              active
                                ? "border-specular-neutral bg-white font-semibold text-[#09090B] shadow-2xs"
                                : "font-medium text-[#64748B] hover:text-[#09090B]",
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
        </main>
      </div>
    </div>
  );
}
