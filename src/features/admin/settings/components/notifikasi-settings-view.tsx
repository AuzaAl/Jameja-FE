"use client";

import { useState } from "react";
import { Bell, Check } from "lucide-react";
import { AdminTopbar } from "@/features/admin/components/admin-topbar";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

interface NotificationPref {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
}

const INITIAL_PREFS: NotificationPref[] = [
  {
    id: "kds-sound",
    title: "Suara Pesanan Baru di KDS",
    description: "Putar nada peringatan setiap kali pesanan baru masuk ke layar dapur/bar.",
    enabled: true,
  },
  {
    id: "low-stock",
    title: "Alert Menu Hampir Habis",
    description: "Tampilkan notifikasi ke admin dan kasir saat stok menu tersisa <= 5 porsi.",
    enabled: true,
  },
  {
    id: "void-alert",
    title: "Notifikasi Void & Diskon Khusus",
    description: "Kirim alert instan ke supervisor saat ada pembatalan item atau nota.",
    enabled: true,
  },
  {
    id: "daily-digest",
    title: "Ringkasan Tutup Shift Harian",
    description: "Rekap otomatis omset harian dan selisih kas setelah seluruh kasir tutup shift.",
    enabled: false,
  },
];

export function NotifikasiSettingsView() {
  const [prefs, setPrefs] = useState<NotificationPref[]>(INITIAL_PREFS);
  const [saved, setSaved] = useState(false);

  const togglePref = (id: string) => {
    setPrefs((prev) => prev.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p)));
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      <AdminTopbar greeting="Preferensi Notifikasi" />

      <div className="flex flex-1 flex-col overflow-hidden px-3.5 pb-3.5">
        <main className="flex flex-1 flex-col gap-4 overflow-y-auto rounded-[16px] bg-[#F5F6F8] p-4 lg:p-5">
          <div className="border-specular-neutral flex max-w-2xl flex-col gap-4 rounded-2xl bg-white p-6 shadow-2xs">
            <div className="flex items-center gap-2.5 border-b border-zinc-100 pb-4">
              <div className="flex size-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-900">
                <Bell className="size-4" />
              </div>
              <div>
                <h2 className="text-[15px] font-semibold text-[#09090B]">
                  Notifikasi &amp; Peringatan
                </h2>
                <p className="text-[12px] text-[#71717A]">
                  Atur peringatan real-time untuk dapur, kasir, dan manajer outlet.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {prefs.map((pref) => (
                <div
                  key={pref.id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-zinc-100 bg-zinc-50/60 p-4"
                >
                  <div>
                    <p className="text-[13px] font-medium text-[#09090B]">{pref.title}</p>
                    <p className="text-[12px] text-[#71717A]">{pref.description}</p>
                  </div>
                  <Switch
                    checked={pref.enabled}
                    onCheckedChange={() => togglePref(pref.id)}
                    aria-label={pref.title}
                  />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2">
              {saved ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                  <Check className="size-4" /> Preferensi notifikasi disimpan
                </span>
              ) : (
                <span />
              )}
              <Button onClick={handleSave}>Simpan Preferensi</Button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
