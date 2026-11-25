"use client";

import { useState } from "react";
import { Check, Wallet } from "lucide-react";
import { AdminTopbar } from "@/features/admin/components/admin-topbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export function ShiftKasirSettingsView() {
  const [defaultModal, setDefaultModal] = useState("500000");
  const [tolerance, setTolerance] = useState("10000");
  const [requireBlindCount, setRequireBlindCount] = useState(true);
  const [autoLockMinutes, setAutoLockMinutes] = useState("10");
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      <AdminTopbar greeting="Aturan Shift & Kasir" />

      <div className="flex flex-1 flex-col overflow-hidden px-3.5 pb-3.5">
        <main className="flex flex-1 flex-col gap-4 overflow-y-auto rounded-[16px] bg-[#F5F6F8] p-4 lg:p-5">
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

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="defaultModal">Modal Awal Default (Rp)</Label>
                <Input
                  id="defaultModal"
                  type="number"
                  value={defaultModal}
                  onChange={(e) => setDefaultModal(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tolerance">Toleransi Selisih Kas (Rp)</Label>
                <Input
                  id="tolerance"
                  type="number"
                  value={tolerance}
                  onChange={(e) => setTolerance(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="autoLock">Auto-Lock Terminal Kasir (Menit Idle)</Label>
              <Input
                id="autoLock"
                type="number"
                value={autoLockMinutes}
                onChange={(e) => setAutoLockMinutes(e.target.value)}
                className="max-w-[200px]"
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
              <Switch checked={requireBlindCount} onCheckedChange={setRequireBlindCount} />
            </div>

            <div className="flex items-center justify-between pt-2">
              {saved ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                  <Check className="size-4" /> Pengaturan shift tersimpan
                </span>
              ) : (
                <span />
              )}
              <Button type="submit">Simpan Kebijakan Shift</Button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
