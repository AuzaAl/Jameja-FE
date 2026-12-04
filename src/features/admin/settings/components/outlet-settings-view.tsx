"use client";

import { useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { Check, MapPin, Pencil, Phone, ShieldAlert, Store, X } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AdminTopbar } from "@/features/admin/components/admin-topbar";
import { useSession } from "@/features/auth/hooks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { toastAction } from "@/lib/toast-action";
import { fetchManageableOutlets, updateOutlet, type ManageableOutletDto } from "../api";

const SETTINGS_TABS: Array<{ label: string; href: Route; active?: boolean }> = [
  { label: "Sistem & Hardware", href: "/admin/settings" as Route },
  { label: "Outlet", href: "/admin/settings/outlet" as Route, active: true },
  { label: "Shift & Kasir", href: "/admin/settings/shift-kasir" as Route },
  { label: "Notifikasi", href: "/admin/settings/notifikasi" as Route },
  { label: "Hak Akses", href: "/admin/settings/roles" as Route },
];

export function OutletSettingsView() {
  const queryClient = useQueryClient();
  const { user, currentOutlet } = useSession();
  const canManageOutlets = user?.role === "admin";

  const [editingOutletId, setEditingOutletId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<{
    name: string;
    address: string;
    phone: string;
    operating_hours: string;
  }>({ name: "", address: "", phone: "", operating_hours: "" });

  const outletsQuery = useQuery({
    queryKey: [...queryKeys.outlets.list(), "manageable"],
    queryFn: fetchManageableOutlets,
    enabled: canManageOutlets,
  });

  const updateOutletMutation = useMutation({
    mutationFn: ({
      outletId,
      payload,
    }: {
      outletId: number;
      payload: Parameters<typeof updateOutlet>[1];
    }) => updateOutlet(outletId, payload),
    onSuccess: async (updated) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.outlets.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() }),
      ]);
      setEditingOutletId(null);
      toastAction("save", `Outlet "${updated.name}" berhasil diperbarui`);
    },
    onError: (err) => {
      toast.error(toApiError(err).message);
    },
  });

  const outlets = outletsQuery.data ?? [];

  const startEdit = (outlet: ManageableOutletDto) => {
    setEditingOutletId(outlet.id);
    setEditDraft({
      name: outlet.name,
      address: outlet.address ?? "",
      phone: outlet.phone ?? "",
      operating_hours: outlet.operating_hours ?? "09:00 – 22:00 WIB",
    });
  };

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF0F4] font-sans antialiased select-none">
      <AdminTopbar greeting="Manajemen Outlet" />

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
                Daftar cabang dan perubahan profil outlet hanya dapat dikelola oleh Admin.
              </p>
              <Link
                href="/admin"
                className="border-specular-primary mt-4 inline-flex h-9 items-center rounded-[8px] bg-[#09090B] px-4 text-[12.5px] font-semibold text-white"
              >
                Kembali ke Dashboard
              </Link>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[16px] font-semibold text-[#09090B]">
                    Daftar Cabang &amp; Outlet
                  </h2>
                  <p className="text-[12.5px] text-[#71717A]">
                    Kelola detail cabang, jam operasional, dan status aktif outlet langsung dari
                    database.
                  </p>
                </div>
              </div>

              {outletsQuery.isLoading ? (
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  <div className="h-44 animate-pulse rounded-2xl bg-white" />
                  <div className="h-44 animate-pulse rounded-2xl bg-white" />
                </div>
              ) : outletsQuery.isError ? (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700">
                  Gagal memuat daftar outlet: {toApiError(outletsQuery.error).message}
                </div>
              ) : (
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {outlets.map((outlet) => {
                    const isEditing = editingOutletId === outlet.id;
                    const isCurrent = currentOutlet?.id === outlet.id;

                    return (
                      <div
                        key={outlet.id}
                        className="border-specular-neutral flex flex-col justify-between gap-4 rounded-2xl bg-white p-5 shadow-2xs"
                      >
                        {isEditing ? (
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold text-[#09090B]">
                                Edit Profil Outlet
                              </span>
                              <button
                                type="button"
                                onClick={() => setEditingOutletId(null)}
                                className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
                              >
                                <X className="size-4" />
                              </button>
                            </div>
                            <Input
                              value={editDraft.name}
                              onChange={(e) =>
                                setEditDraft((prev) => ({ ...prev, name: e.target.value }))
                              }
                              placeholder="Nama outlet"
                              className="h-9 text-xs"
                            />
                            <Input
                              value={editDraft.address}
                              onChange={(e) =>
                                setEditDraft((prev) => ({ ...prev, address: e.target.value }))
                              }
                              placeholder="Alamat lengkap"
                              className="h-9 text-xs"
                            />
                            <Input
                              value={editDraft.phone}
                              onChange={(e) =>
                                setEditDraft((prev) => ({ ...prev, phone: e.target.value }))
                              }
                              placeholder="Telepon outlet"
                              className="h-9 text-xs"
                            />
                            <Input
                              value={editDraft.operating_hours}
                              onChange={(e) =>
                                setEditDraft((prev) => ({
                                  ...prev,
                                  operating_hours: e.target.value,
                                }))
                              }
                              placeholder="Contoh: 09:00 – 22:00 WIB"
                              className="h-9 text-xs"
                            />
                            <div className="flex justify-end gap-2 pt-1">
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => setEditingOutletId(null)}
                                className="h-8 text-xs"
                              >
                                Batal
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                disabled={updateOutletMutation.isPending || !editDraft.name.trim()}
                                onClick={() =>
                                  updateOutletMutation.mutate({
                                    outletId: outlet.id,
                                    payload: {
                                      name: editDraft.name.trim(),
                                      address: editDraft.address.trim() || null,
                                      phone: editDraft.phone.trim() || null,
                                      operating_hours: editDraft.operating_hours.trim() || null,
                                    },
                                  })
                                }
                                className="h-8 gap-1 text-xs"
                              >
                                <Check className="size-3.5" />
                                Simpan
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex min-w-0 items-center gap-2.5">
                                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-800">
                                  <Store className="size-4" />
                                </div>
                                <div className="min-w-0">
                                  <h3 className="truncate text-[14px] font-semibold text-[#09090B]">
                                    {outlet.name}
                                  </h3>
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-mono text-[11px] text-[#71717A]">
                                      {outlet.slug}
                                    </span>
                                    {isCurrent && (
                                      <span className="rounded bg-[#EFF6FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#2563EB]">
                                        Aktif Dipilih
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <Badge variant={outlet.is_active ? "default" : "secondary"}>
                                {outlet.is_active ? "Aktif" : "Nonaktif"}
                              </Badge>
                            </div>

                            <div className="space-y-1.5 text-[12.5px] text-[#52525B]">
                              <p className="flex items-start gap-1.5">
                                <MapPin className="mt-0.5 size-3.5 shrink-0 text-zinc-400" />
                                <span>{outlet.address || "Alamat belum diisi"}</span>
                              </p>
                              <p className="flex items-center gap-1.5">
                                <Phone className="size-3.5 shrink-0 text-zinc-400" />
                                <span>{outlet.phone || "-"}</span>
                              </p>
                              <p className="pl-5 text-[12px] text-[#71717A]">
                                Jam buka: {outlet.operating_hours ?? "09:00 – 22:00 WIB"}
                              </p>
                            </div>

                            <div className="flex items-center justify-between border-t border-zinc-100 pt-3">
                              <button
                                type="button"
                                onClick={() => startEdit(outlet)}
                                className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline"
                              >
                                <Pencil className="size-3" />
                                Edit Detail
                              </button>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-[#71717A]">Status</span>
                                <Switch
                                  checked={outlet.is_active}
                                  disabled={updateOutletMutation.isPending || isCurrent}
                                  onCheckedChange={(nextActive) =>
                                    updateOutletMutation.mutate({
                                      outletId: outlet.id,
                                      payload: { is_active: nextActive },
                                    })
                                  }
                                  aria-label={`Toggle ${outlet.name}`}
                                />
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="flex justify-end">
                <Button variant="outline" size="sm" asChild>
                  <Link href={"/admin/settings" as Route}>Kembali ke Pengaturan Utama</Link>
                </Button>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
