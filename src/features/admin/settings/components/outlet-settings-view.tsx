"use client";

import { useState } from "react";
import { Check, MapPin, Pencil, Phone, Store, X } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSession } from "@/features/auth/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { toastAction } from "@/lib/toast-action";
import { fetchManageableOutlets, updateOutlet, type ManageableOutletDto } from "../api";
import { SettingsPageShell } from "./settings-page-shell";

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
    <SettingsPageShell
      activeKey="outlet"
      greeting="Manajemen Outlet"
      restrictedDescription="Daftar cabang dan perubahan profil outlet hanya dapat dikelola oleh Admin."
      contextNote={
        <span>
          Outlet aktif:{" "}
          <strong className="font-semibold text-[#09090B]">
            {currentOutlet?.name ?? "Jameja Outlet"}
          </strong>{" "}
          · {outlets.length} cabang terdaftar di database.
        </span>
      }
    >
      <section className="border-specular-neutral flex w-full flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs">
        <div className="flex min-h-[71px] items-center gap-3 px-5 py-4">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[#F4F4F5] text-[#09090B]">
            <Store className="size-4" />
          </div>
          <div>
            <h2 className="text-[16px] font-semibold tracking-tight text-[#09090B]">
              Daftar Cabang &amp; Outlet
            </h2>
            <p className="mt-0.5 text-[12px] text-[#52525B] select-text">
              Kelola alamat, nomor telepon, jam operasional, dan status aktif cabang secara
              terpusat.
            </p>
          </div>
        </div>

        <div className="h-[1px] w-full bg-[#E4E4E7]" />

        <div className="p-5">
          {outletsQuery.isLoading ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="h-48 animate-pulse rounded-[14px] bg-[#F4F4F5]" />
              <div className="h-48 animate-pulse rounded-[14px] bg-[#F4F4F5]" />
            </div>
          ) : outletsQuery.isError ? (
            <div className="rounded-[12px] border border-rose-200 bg-rose-50 p-4 text-[12.5px] text-rose-700">
              Gagal memuat daftar outlet: {toApiError(outletsQuery.error).message}
            </div>
          ) : outlets.length === 0 ? (
            <p className="py-6 text-center text-[13px] text-[#52525B]">
              Belum ada data cabang outlet yang tersedia.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {outlets.map((outlet) => {
                const isEditing = editingOutletId === outlet.id;
                const isCurrent = currentOutlet?.id === outlet.id;

                return (
                  <article
                    key={outlet.id}
                    className="border-specular-neutral flex flex-col justify-between gap-4 rounded-[14px] bg-[#FAFAFB] p-5"
                  >
                    {isEditing ? (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[13.5px] font-semibold text-[#09090B]">
                            Edit Profil Outlet
                          </span>
                          <button
                            type="button"
                            aria-label="Tutup form edit outlet"
                            onClick={() => setEditingOutletId(null)}
                            className="cursor-pointer rounded-[6px] p-1 text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#09090B] focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none"
                          >
                            <X className="size-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          <div className="space-y-1 sm:col-span-2">
                            <Label
                              htmlFor={`outlet-name-${outlet.id}`}
                              className="text-[12px] font-medium text-[#09090B]"
                            >
                              Nama Outlet
                            </Label>
                            <Input
                              id={`outlet-name-${outlet.id}`}
                              value={editDraft.name}
                              onChange={(e) =>
                                setEditDraft((prev) => ({ ...prev, name: e.target.value }))
                              }
                              placeholder="Nama outlet"
                              className="h-9 bg-white text-[13px]"
                            />
                          </div>

                          <div className="space-y-1 sm:col-span-2">
                            <Label
                              htmlFor={`outlet-address-${outlet.id}`}
                              className="text-[12px] font-medium text-[#09090B]"
                            >
                              Alamat Lengkap
                            </Label>
                            <Input
                              id={`outlet-address-${outlet.id}`}
                              value={editDraft.address}
                              onChange={(e) =>
                                setEditDraft((prev) => ({ ...prev, address: e.target.value }))
                              }
                              placeholder="Alamat lengkap"
                              className="h-9 bg-white text-[13px]"
                            />
                          </div>

                          <div className="space-y-1">
                            <Label
                              htmlFor={`outlet-phone-${outlet.id}`}
                              className="text-[12px] font-medium text-[#09090B]"
                            >
                              Telepon
                            </Label>
                            <Input
                              id={`outlet-phone-${outlet.id}`}
                              value={editDraft.phone}
                              onChange={(e) =>
                                setEditDraft((prev) => ({ ...prev, phone: e.target.value }))
                              }
                              placeholder="Telepon outlet"
                              className="h-9 bg-white text-[13px] tabular-nums"
                            />
                          </div>

                          <div className="space-y-1">
                            <Label
                              htmlFor={`outlet-hours-${outlet.id}`}
                              className="text-[12px] font-medium text-[#09090B]"
                            >
                              Jam Operasional
                            </Label>
                            <Input
                              id={`outlet-hours-${outlet.id}`}
                              value={editDraft.operating_hours}
                              onChange={(e) =>
                                setEditDraft((prev) => ({
                                  ...prev,
                                  operating_hours: e.target.value,
                                }))
                              }
                              placeholder="Contoh: 09:00 – 22:00 WIB"
                              className="h-9 bg-white text-[13px] tabular-nums"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setEditingOutletId(null)}
                            className="h-8 text-[12px]"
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
                            className="border-specular-primary h-8 gap-1.5 text-[12px] font-semibold text-white"
                            style={{
                              background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
                            }}
                          >
                            <Check className="size-3.5" />
                            <span>Simpan</span>
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-white text-[#09090B] shadow-2xs">
                              <Store className="size-4" />
                            </div>
                            <div className="min-w-0">
                              <h3 className="truncate text-[14.5px] font-semibold text-[#09090B]">
                                {outlet.name}
                              </h3>
                              <p className="font-mono text-[11px] text-[#52525B] select-text">
                                {outlet.slug}
                              </p>
                            </div>
                          </div>

                          {isCurrent ? (
                            <span className="border-specular-status inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#EFF6FF] px-2.5 py-1 text-[11px] font-semibold text-[#2563EB] [--specular-color:#2563EB]">
                              <span className="size-1.5 rounded-full bg-[#2563EB]" />
                              Sedang Dipilih
                            </span>
                          ) : outlet.is_active ? (
                            <span className="border-specular-status inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#ECFDF5] px-2.5 py-1 text-[11px] font-semibold text-[#065F46] [--specular-color:#059669]">
                              <span className="size-1.5 rounded-full bg-[#059669]" />
                              Aktif
                            </span>
                          ) : (
                            <span className="inline-flex shrink-0 items-center rounded-full bg-[#F4F4F5] px-2.5 py-1 text-[11px] font-medium text-[#52525B]">
                              Nonaktif
                            </span>
                          )}
                        </div>

                        <div className="space-y-1.5 text-[12.5px] text-[#52525B] select-text">
                          <p className="flex items-start gap-2">
                            <MapPin className="mt-0.5 size-3.5 shrink-0 text-[#71717A]" />
                            <span>{outlet.address || "Alamat belum diisi"}</span>
                          </p>
                          <p className="flex items-center gap-2 tabular-nums">
                            <Phone className="size-3.5 shrink-0 text-[#71717A]" />
                            <span>{outlet.phone || "-"}</span>
                          </p>
                          <p className="pl-5.5 text-[12px] text-[#52525B] tabular-nums">
                            Jam buka: {outlet.operating_hours ?? "09:00 – 22:00 WIB"}
                          </p>
                        </div>

                        <div className="flex items-center justify-between border-t border-[#E4E4E7]/80 pt-3">
                          <button
                            type="button"
                            onClick={() => startEdit(outlet)}
                            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-[12px] font-medium text-[#2563EB] transition-colors hover:bg-[#EFF6FF] focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:outline-none"
                          >
                            <Pencil className="size-3.5" />
                            <span>Edit Detail</span>
                          </button>

                          {isCurrent ? (
                            <span className="text-[12px] font-medium text-[#52525B]">
                              Outlet aktif sesi ini
                            </span>
                          ) : (
                            <div className="flex items-center gap-2">
                              <label
                                htmlFor={`outlet-active-${outlet.id}`}
                                className="cursor-pointer text-[12px] font-medium text-[#52525B]"
                              >
                                Status Cabang
                              </label>
                              <Switch
                                id={`outlet-active-${outlet.id}`}
                                checked={outlet.is_active}
                                disabled={updateOutletMutation.isPending}
                                onCheckedChange={(nextActive) =>
                                  updateOutletMutation.mutate({
                                    outletId: outlet.id,
                                    payload: { is_active: nextActive },
                                  })
                                }
                                aria-label={`Aktifkan atau nonaktifkan ${outlet.name}`}
                              />
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </SettingsPageShell>
  );
}
