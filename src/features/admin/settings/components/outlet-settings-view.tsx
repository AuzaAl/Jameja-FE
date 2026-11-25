"use client";

import { useState } from "react";
import { Check, MapPin, Store } from "lucide-react";
import { AdminTopbar } from "@/features/admin/components/admin-topbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

interface OutletItem {
  id: string;
  name: string;
  code: string;
  address: string;
  hours: string;
  active: boolean;
}

const INITIAL_OUTLETS: OutletItem[] = [
  {
    id: "outlet-1",
    name: "JaMeja Restobar — Kemang (Pusat)",
    code: "JMG-01",
    address: "Jl. Kemang Raya No. 48, Jakarta Selatan",
    hours: "10:00 – 23:00 WIB",
    active: true,
  },
  {
    id: "outlet-2",
    name: "JaMeja Express — Senopati",
    code: "JMG-02",
    address: "Jl. Senopati No. 19, Jakarta Selatan",
    hours: "09:00 – 22:00 WIB",
    active: true,
  },
  {
    id: "outlet-3",
    name: "JaMeja Kitchen — PIK",
    code: "JMG-03",
    address: "Ruko Golf Island Blok C-12, Jakarta Utara",
    hours: "11:00 – 23:00 WIB",
    active: false,
  },
];

export function OutletSettingsView() {
  const [outlets, setOutlets] = useState<OutletItem[]>(INITIAL_OUTLETS);
  const [savedNotice, setSavedNotice] = useState(false);

  const toggleOutlet = (id: string) => {
    setOutlets((prev) => prev.map((o) => (o.id === id ? { ...o, active: !o.active } : o)));
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      <AdminTopbar greeting="Manajemen Outlet" />

      <div className="flex flex-1 flex-col overflow-hidden px-3.5 pb-3.5">
        <main className="flex flex-1 flex-col gap-4 overflow-y-auto rounded-[16px] bg-[#F5F6F8] p-4 lg:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-semibold text-[#09090B]">
                Daftar Cabang &amp; Outlet
              </h2>
              <p className="text-[12.5px] text-[#71717A]">
                Aktifkan atau nonaktifkan operasional outlet serta pantau jam operasional harian.
              </p>
            </div>
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                <Check className="size-3.5" /> Status outlet diperbarui
              </span>
            )}
          </div>

          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {outlets.map((outlet) => (
              <div
                key={outlet.id}
                className="border-specular-neutral flex flex-col justify-between gap-4 rounded-2xl bg-white p-5 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-800">
                      <Store className="size-4" />
                    </div>
                    <div>
                      <h3 className="text-[14px] font-semibold text-[#09090B]">{outlet.name}</h3>
                      <span className="font-mono text-[11px] text-[#71717A]">{outlet.code}</span>
                    </div>
                  </div>
                  <Badge variant={outlet.active ? "default" : "secondary"}>
                    {outlet.active ? "Aktif" : "Nonaktif"}
                  </Badge>
                </div>

                <div className="space-y-1 text-[12.5px] text-[#52525B]">
                  <p className="flex items-start gap-1.5">
                    <MapPin className="mt-0.5 size-3.5 shrink-0 text-zinc-400" />
                    <span>{outlet.address}</span>
                  </p>
                  <p className="pl-5 text-[12px] text-[#71717A]">Jam buka: {outlet.hours}</p>
                </div>

                <div className="flex items-center justify-between border-t border-zinc-100 pt-3">
                  <span className="text-xs font-medium text-[#52525B]">Status Operasional</span>
                  <Switch
                    checked={outlet.active}
                    onCheckedChange={() => toggleOutlet(outlet.id)}
                    aria-label={`Toggle ${outlet.name}`}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <Button variant="outline" size="sm" asChild>
              <a href="/admin/settings">Kembali ke Pengaturan Utama</a>
            </Button>
          </div>
        </main>
      </div>
    </div>
  );
}
