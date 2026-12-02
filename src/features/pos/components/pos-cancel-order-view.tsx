"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { AlertTriangle, ArrowLeft, ChefHat, Lock } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authService } from "@/features/auth/api";
import { useSession } from "@/features/auth/hooks";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { toastAction } from "@/lib/toast-action";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui-store";
import { cancelOrder, fetchOrderDetail } from "../api";

const VOID_REASONS = [
  "Pelanggan membatalkan pesanan (Walk-out)",
  "Salah input nomor meja / double order",
  "Bahan makanan atau stok habis di dapur",
  "Perubahan menu sebelum hidangan disajikan",
  "Lainnya (tulis keterangan)",
];

function formatIdr(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

interface PosCancelOrderViewProps {
  orderId: string;
}

export function PosCancelOrderView({ orderId }: PosCancelOrderViewProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { role } = useSession();
  const isSupervisorOrAdmin = role === "supervisor" || role === "admin";
  const sidebarOpen = useUiStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUiStore((s) => s.setSidebarOpen);

  const numericOrderId = useMemo(() => {
    const match = orderId.match(/\d+/);
    return match ? Number(match[0]) : null;
  }, [orderId]);

  const orderQuery = useQuery({
    queryKey: queryKeys.orders.detail(numericOrderId ?? "none"),
    queryFn: () => fetchOrderDetail(numericOrderId!),
    enabled: numericOrderId !== null,
  });

  const [selectedReason, setSelectedReason] = useState<string>(VOID_REASONS[0]);
  const [customNote, setCustomNote] = useState("");
  const [supervisorPin, setSupervisorPin] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const order = orderQuery.data;
  const items = useMemo(
    () => (order?.items ?? []).filter((item) => !item.voided_at),
    [order?.items],
  );
  const totalVoidIdr = order?.total_amount ?? items.reduce((sum, item) => sum + item.line_total, 0);
  const cookingCount = items.filter((item) => {
    const s = item.status.toLowerCase();
    return s === "preparing" || s === "ready";
  }).length;

  const isOtherReason = selectedReason === VOID_REASONS[4];

  const cancelMutation = useMutation({
    mutationFn: async () => {
      if (!order) throw new Error("Pesanan tidak ditemukan.");
      const reasonSummary = isOtherReason
        ? customNote.trim()
        : customNote.trim()
          ? `${selectedReason}: ${customNote.trim()}`
          : selectedReason;

      let stepUpToken: string | undefined;
      if (!isSupervisorOrAdmin || /^\d{4,8}$/.test(supervisorPin)) {
        const verified = await authService.verifyPin({
          pin: supervisorPin,
          permission: "orders.cancel",
        });
        stepUpToken = verified.step_up_token;
      }
      return cancelOrder(order.id, reasonSummary, stepUpToken);
    },
    onSuccess: async (cancelled) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.tables.all }),
      ]);
      toastAction("reject", `Order ${cancelled.code} dibatalkan`);
      router.push("/pos" as Route);
    },
    onError: (err) => {
      const msg = toApiError(err).message;
      setErrorMsg(msg);
      toast.error(msg);
    },
  });

  const handleConfirmVoid = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (isOtherReason && customNote.trim().length < 5) {
      setErrorMsg("Tuliskan alasan pembatalan minimal 5 karakter.");
      return;
    }

    if (!isSupervisorOrAdmin && !/^\d{4,8}$/.test(supervisorPin)) {
      setErrorMsg("Masukkan 4–8 digit PIN otorisasi Supervisor/Admin untuk membatalkan order.");
      return;
    }

    cancelMutation.mutate();
  };

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#F8F8FA] text-[#09090B]">
      <header className="flex min-h-[68px] shrink-0 items-center justify-between gap-3 border-b border-[#E4E4E7] bg-white px-6 py-2">
        <div className="flex items-center">
          <div
            aria-hidden={sidebarOpen}
            className={cn(
              "flex items-center overflow-hidden motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]",
              sidebarOpen
                ? "pointer-events-none mr-0 max-w-0 opacity-0"
                : "mr-3 max-w-[48px] opacity-100",
            )}
          >
            <button
              type="button"
              tabIndex={sidebarOpen ? -1 : 0}
              onClick={() => setSidebarOpen(true)}
              title="Buka Sidebar Navigasi"
              aria-label="Buka Sidebar Navigasi"
              className="flex size-[30px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[8px] bg-[#09090B] transition hover:opacity-90"
            >
              <Image
                src="/images/auth/JamejaLogo.png"
                alt="JaMeja"
                width={30}
                height={30}
                className="size-[30px] object-contain"
              />
            </button>
            <div className="ml-3 h-3.5 w-px shrink-0 bg-[#E4E4E7]" />
          </div>

          <Link
            href={`/pos/order/${orderId}` as Route}
            className="mr-3 inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-2.5 text-xs font-medium text-[#18181B] transition hover:bg-[#F4F4F5]"
          >
            <ArrowLeft className="size-3.5" />
            Detail Order
          </Link>

          <div className="flex items-center gap-1.5 text-sm">
            <span className="font-medium text-[#71717A]">POS</span>
            <span className="font-medium text-[#71717A]">
              / Order {order?.code ?? `#${orderId}`}
            </span>
            <span className="font-semibold text-[#9F1239]">/ Batalkan Pesanan</span>
          </div>
        </div>

        <span className="rounded-full bg-[#FFE4E6] px-3 py-1 text-xs font-semibold text-[#9F1239]">
          Memerlukan Otorisasi PIN
        </span>
      </header>

      <main className="flex-1 overflow-y-auto px-6 py-6">
        <form
          onSubmit={handleConfirmVoid}
          className="mx-auto grid max-w-5xl grid-cols-1 gap-6 lg:grid-cols-12"
        >
          <div className="flex flex-col gap-5 lg:col-span-7">
            <section className="rounded-xl border border-[#E4E4E7] bg-white p-5">
              <h1 className="text-lg font-bold tracking-[-0.02em] text-[#09090B]">
                Alasan Pembatalan Order {order?.code ?? `#${orderId}`}
              </h1>
              <p className="mt-1 text-xs text-[#71717A]">
                Setiap pembatalan order dicatat pada audit log kasir beserta alasan dan otorisasi
                PIN.
              </p>

              <fieldset className="mt-4 flex flex-col gap-2">
                <legend className="sr-only">Pilih alasan pembatalan</legend>
                {VOID_REASONS.map((reason) => {
                  const active = selectedReason === reason;
                  return (
                    <label
                      key={reason}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-3 text-sm transition",
                        active
                          ? "border-[#09090B] bg-[#F4F4F5] font-medium text-[#09090B]"
                          : "border-[#E4E4E7] bg-white text-[#18181B] hover:bg-[#FAFAFA]",
                      )}
                    >
                      <input
                        type="radio"
                        name="voidReason"
                        value={reason}
                        checked={active}
                        onChange={() => {
                          setSelectedReason(reason);
                          setErrorMsg(null);
                        }}
                        className="size-4 accent-[#09090B]"
                      />
                      <span>{reason}</span>
                    </label>
                  );
                })}
              </fieldset>

              <div className="mt-4">
                <label htmlFor="void-notes" className="block text-xs font-semibold text-[#18181B]">
                  Catatan Tambahan {isOtherReason ? "(Wajib)" : "(Opsional)"}
                </label>
                <textarea
                  id="void-notes"
                  rows={3}
                  value={customNote}
                  onChange={(e) => {
                    setCustomNote(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder="Contoh: Tamu pindah restoran karena waktu tunggu..."
                  className="mt-1.5 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#09090B] placeholder:text-[#A1A1AA] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            </section>

            <section className="rounded-xl border border-[#E4E4E7] bg-white">
              <div className="flex items-center justify-between border-b border-[#E4E4E7] px-5 py-3.5">
                <h2 className="text-sm font-semibold text-[#09090B]">
                  Daftar Item yang Akan Dibatalkan ({items.length})
                </h2>
                <span className="text-xs text-[#71717A]">
                  Meja {order?.dining_table?.code ?? "-"}
                </span>
              </div>
              <div className="divide-y divide-[#E4E4E7]">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-5 py-3 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex size-7 items-center justify-center rounded-md bg-[#F4F4F5] font-mono text-xs font-bold text-[#09090B] tabular-nums">
                        {item.quantity}x
                      </span>
                      <div>
                        <p className="font-medium text-[#09090B]">{item.menu_name}</p>
                        <p className="text-xs text-[#71717A]">
                          {item.station_label ?? (item.station === "bar" ? "Bar" : "Dapur")}
                        </p>
                      </div>
                    </div>
                    <span className="font-semibold text-[#09090B] tabular-nums">
                      {formatIdr(item.line_total)}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="flex flex-col gap-5 lg:sticky lg:top-0 lg:col-span-5 lg:self-start">
            {cookingCount > 0 && (
              <div className="flex items-start gap-3 rounded-xl border border-[#FDE68A] bg-[#FEF3C7] p-4 text-[#92400E]">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <div className="text-xs leading-relaxed">
                  <p className="font-semibold">{cookingCount} item sudah diproses di Dapur / Bar</p>
                  <p className="mt-0.5">
                    Pastikan tim dapur dan bar sudah diberitahu agar tidak melanjutkan penyajian.
                  </p>
                </div>
              </div>
            )}

            <section className="rounded-xl border border-[#E4E4E7] bg-white p-5">
              <div className="flex items-center gap-2">
                <ChefHat className="size-4 text-[#71717A]" />
                <h2 className="text-sm font-semibold text-[#09090B]">Ringkasan Dampak Void</h2>
              </div>

              <dl className="mt-4 divide-y divide-[#E4E4E7] text-sm">
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-[#71717A]">Nomor Order</dt>
                  <dd className="font-mono font-semibold text-[#09090B]">
                    {order?.code ?? `#${orderId}`}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-[#71717A]">Meja</dt>
                  <dd className="font-semibold text-[#09090B]">
                    {order?.dining_table?.code ?? "-"}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-[#71717A]">Total Nilai Void</dt>
                  <dd className="text-base font-bold text-[#9F1239] tabular-nums">
                    {formatIdr(totalVoidIdr)}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 border-t border-[#E4E4E7] pt-5">
                <label
                  htmlFor="supervisor-pin"
                  className="flex items-center gap-1.5 text-xs font-semibold text-[#09090B]"
                >
                  <Lock className="size-3.5 text-[#71717A]" />
                  PIN Otorisasi Supervisor / Admin (6 digit)
                </label>
                <input
                  id="supervisor-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={supervisorPin}
                  onChange={(e) => {
                    setSupervisorPin(e.target.value.replace(/\D/g, ""));
                    setErrorMsg(null);
                  }}
                  placeholder="••••••"
                  className="mt-2 h-11 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-center font-mono text-base tracking-[0.35em] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                />
                {errorMsg && (
                  <p role="alert" className="mt-2 text-xs font-medium text-[#9F1239]">
                    {errorMsg}
                  </p>
                )}
              </div>

              <div className="mt-5 flex flex-col gap-2">
                <button
                  type="submit"
                  disabled={cancelMutation.isPending || !order}
                  className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-[#9F1239] px-4 text-sm font-semibold text-white transition hover:bg-[#881337] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {cancelMutation.isPending ? "Memproses Void..." : "Batalkan & Void Order"}
                </button>
                <Link
                  href={`/pos/order/${orderId}` as Route}
                  className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-[#E4E4E7] bg-white px-4 text-xs font-semibold text-[#18181B] transition hover:bg-[#F4F4F5]"
                >
                  Kembali ke Detail Order
                </Link>
              </div>
            </section>
          </div>
        </form>
      </main>
    </div>
  );
}
