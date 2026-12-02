"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { Users, CheckCircle2, Clock, Receipt, ChefHat, Zap } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { fetchMenus } from "@/features/admin/menu/api";
import { authService } from "@/features/auth/api";
import { useSession } from "@/features/auth/hooks";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { printOrderReceipt, reprintOrderStationTicket } from "@/lib/thermal-print";
import { toastAction } from "@/lib/toast-action";
import { addOrderItems, cancelOrder, fetchOrderDetail, fetchOrders, voidOrderItem } from "../api";

function formatIdr(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

const VOID_REASONS = [
  "Pelanggan membatalkan pesanan (Walk-out)",
  "Salah input nomor meja / double order",
  "Bahan makanan habis di dapur",
];

interface PosOrderDetailViewProps {
  rawOrderId?: string;
}

export function PosOrderDetailView({ rawOrderId = "" }: PosOrderDetailViewProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const parsedId = useMemo(() => {
    const match = rawOrderId.match(/\d+/);
    return match ? Number(match[0]) : null;
  }, [rawOrderId]);

  const activeOrdersFallbackQuery = useQuery({
    queryKey: queryKeys.orders.list({ active: true, limit: 1 }),
    queryFn: () => fetchOrders({ active: true, per_page: 1 }),
    enabled: parsedId === null,
  });

  const resolvedOrderId = parsedId ?? activeOrdersFallbackQuery.data?.[0]?.id ?? null;

  const orderQuery = useQuery({
    queryKey: queryKeys.orders.detail(resolvedOrderId ?? "none"),
    queryFn: () => fetchOrderDetail(resolvedOrderId!),
    enabled: resolvedOrderId !== null,
  });

  const menusQuery = useQuery({
    queryKey: queryKeys.menu.list(),
    queryFn: fetchMenus,
  });

  const [selectedVoidReason, setSelectedVoidReason] = useState<string>(VOID_REASONS[0]);
  const [voidNote, setVoidNote] = useState<string>("");
  const [supervisorPin, setSupervisorPin] = useState<string>("");
  const { role } = useSession();
  const isSupervisorOrAdmin = role === "supervisor" || role === "admin";

  const order = orderQuery.data;
  const visibleItems = useMemo(
    () => (order?.items ?? []).filter((item) => !item.voided_at),
    [order?.items],
  );

  const quickAddMenus = useMemo(
    () => (menusQuery.data ?? []).filter((m) => m.is_available && !m.is_sold_out).slice(0, 4),
    [menusQuery.data],
  );

  const invalidateOrderAndTables = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.all }),
    ]);
  };

  const quickAddMutation = useMutation({
    mutationFn: async ({ menuId }: { menuId: number; name: string }) => {
      if (!order) throw new Error("Order tidak ditemukan.");
      return addOrderItems(order.id, [{ menu_id: menuId, quantity: 1 }]);
    },
    onSuccess: async (_res, vars) => {
      await invalidateOrderAndTables();
      toastAction("save", `${vars.name} ditambahkan ke pesanan`);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const voidItemMutation = useMutation({
    mutationFn: async ({ itemId, name }: { itemId: number; name: string }) => {
      if (!order) throw new Error("Order tidak ditemukan.");
      return {
        name,
        res: await voidOrderItem({
          order_id: order.id,
          item_id: itemId,
          reason: voidNote.trim() || "Void item dari detail order POS",
        }),
      };
    },
    onSuccess: async ({ name }) => {
      await invalidateOrderAndTables();
      toastAction("delete", `${name} berhasil di-void`);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const cancelOrderMutation = useMutation({
    mutationFn: async () => {
      if (!order) throw new Error("Order tidak ditemukan.");
      const reason = voidNote.trim()
        ? `${selectedVoidReason}: ${voidNote.trim()}`
        : selectedVoidReason;
      let stepUpToken: string | undefined;
      if (!isSupervisorOrAdmin) {
        if (!/^\d{4,8}$/.test(supervisorPin)) {
          throw new Error("Masukkan 4–8 digit PIN Supervisor/Admin.");
        }
        const verified = await authService.verifyPin({
          pin: supervisorPin,
          permission: "orders.cancel",
        });
        stepUpToken = verified.step_up_token;
      }
      return cancelOrder(order.id, reason, stepUpToken);
    },
    onSuccess: async (cancelled) => {
      setSupervisorPin("");
      await invalidateOrderAndTables();
      toastAction("reject", `Pesanan ${cancelled.code} dibatalkan`);
      router.push("/pos");
    },
    onError: (err) => {
      setSupervisorPin("");
      toast.error(toApiError(err).message);
    },
  });

  const tableCode = order?.dining_table?.code ?? "-";
  const orderCodeDisplay = order?.code ?? (rawOrderId || "-");

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-white select-none dark:bg-zinc-950">
      <header className="flex h-[52px] shrink-0 items-center justify-between border-b border-[#E4E4E7] bg-white px-5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-3">
          <Link
            href="/pos"
            title="Kembali ke POS"
            className="flex h-[26.35px] w-[28px] items-center justify-center rounded-lg bg-[#18181B] text-white shadow-xs transition hover:opacity-90 active:scale-95 dark:bg-zinc-800"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 6h16" />
              <path d="M7 6v12" />
              <path d="M17 6v12" />
              <path d="M4 10h16" />
            </svg>
          </Link>

          <div className="h-3.5 w-px bg-[#E4E4E7] dark:bg-zinc-800" />

          <span className="text-[13px] font-normal text-[#71717A] dark:text-zinc-400">
            POS / Detail Order {orderCodeDisplay} · Meja {tableCode}
          </span>
        </div>

        <div className="border-specular-neutral relative size-[26px] shrink-0 overflow-hidden rounded-full shadow-2xs">
          <Image
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
            alt="Staff Avatar"
            fill
            unoptimized
            className="object-cover"
          />
        </div>
      </header>

      {orderQuery.isError ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
          <p className="text-sm font-semibold text-zinc-900">Gagal memuat detail pesanan</p>
          <p className="text-xs text-zinc-500">{toApiError(orderQuery.error).message}</p>
          <Link
            href="/pos"
            className="mt-2 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white"
          >
            Kembali ke Denah Meja
          </Link>
        </div>
      ) : !order ? (
        <div className="flex flex-1 items-center justify-center text-xs text-zinc-500">
          {resolvedOrderId === null && !activeOrdersFallbackQuery.isLoading
            ? "Belum ada pesanan aktif yang dipilih."
            : "Memuat detail pesanan..."}
        </div>
      ) : (
        <div className="flex flex-1 overflow-hidden">
          <main className="flex flex-1 flex-col justify-between overflow-y-auto bg-[#FAFAFA] p-5 xl:p-6 dark:bg-zinc-950/60">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-[18px] font-semibold text-[#18181B] dark:text-zinc-100">
                    Item Pesanan: Meja {tableCode}
                  </h1>
                  <p className="mt-0.5 text-[12px] font-medium text-[#71717A] dark:text-zinc-400">
                    Total {visibleItems.length} item · Status: {order.status_label ?? order.status}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/pos/order/${order.id}/tambah-item` as Route}
                    className="border-specular-primary flex h-[36px] items-center justify-center rounded-[10px] bg-[#18181B] bg-gradient-to-r from-[#52525B] to-[#0A0A0A] px-4 text-[13px] font-semibold text-white shadow-xs transition hover:opacity-95 active:scale-95 dark:from-zinc-700 dark:to-zinc-900"
                  >
                    + Tambah Menu
                  </Link>

                  <Link
                    href={`/pos/order/${order.id}/batalkan` as Route}
                    className="border-specular-neutral flex h-[36px] items-center justify-center rounded-xl bg-white px-4 text-[13px] font-semibold text-rose-600 shadow-2xs transition hover:bg-rose-50 active:scale-95"
                  >
                    Batalkan (PIN)
                  </Link>

                  <Link
                    href="/pos/meja/pindah-meja"
                    className="border-specular-neutral flex h-[36px] items-center justify-center rounded-xl bg-white px-4 text-[13px] font-semibold text-[#18181B] shadow-2xs transition hover:bg-zinc-50 active:scale-95 dark:bg-zinc-800 dark:text-zinc-200"
                  >
                    Pindah Meja
                  </Link>
                </div>
              </div>

              <div className="border-specular-neutral flex flex-col gap-2.5 rounded-xl bg-white p-4 shadow-2xs xl:p-5 dark:bg-zinc-900">
                <div className="flex flex-col gap-2.5">
                  {visibleItems.length === 0 ? (
                    <div className="py-8 text-center text-xs text-zinc-500">
                      Belum ada item pada order ini. Gunakan &ldquo;+ Tambah Menu&rdquo; untuk
                      memesan.
                    </div>
                  ) : (
                    visibleItems.map((item) => {
                      const st = item.status.toLowerCase();
                      return (
                        <div
                          key={item.id}
                          className="border-specular-neutral flex min-h-[62px] items-center justify-between gap-3 rounded-[10px] bg-[#FAFAFA] px-4 py-3 transition dark:bg-zinc-800/50"
                        >
                          <div className="flex min-w-0 flex-1 flex-col justify-center">
                            <div className="flex items-center gap-2">
                              <span className="truncate text-[14px] font-semibold text-[#18181B] dark:text-zinc-200">
                                {item.quantity}x {item.menu_name}
                              </span>
                              <span className="text-[12px] font-normal text-[#71717A] tabular-nums dark:text-zinc-400">
                                · {formatIdr(item.unit_price)} / porsi
                              </span>
                            </div>
                            {item.notes && (
                              <span className="text-[11px] font-medium text-[#0284C7] dark:text-sky-400">
                                Catatan: {item.notes}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-3">
                            {st === "ready" ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-2.5 py-1 text-xs font-medium text-[#166534]">
                                <CheckCircle2 className="size-3.5" />
                                <span>{item.status_label ?? "Siap"}</span>
                              </span>
                            ) : st === "served" || st === "paid" ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F4F5] px-2.5 py-1 text-xs font-medium text-[#71717A]">
                                <Receipt className="size-3.5" />
                                <span>{item.status_label ?? "Disajikan"}</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-2.5 py-1 text-xs font-medium text-[#92400E]">
                                <Clock className="size-3.5" />
                                <span>{item.status_label ?? "Diproses"}</span>
                              </span>
                            )}

                            <span className="w-24 text-right text-[14px] font-semibold text-[#18181B] tabular-nums dark:text-zinc-100">
                              {formatIdr(item.line_total)}
                            </span>

                            <button
                              type="button"
                              disabled={voidItemMutation.isPending}
                              onClick={() =>
                                voidItemMutation.mutate({ itemId: item.id, name: item.menu_name })
                              }
                              title={`Void ${item.menu_name}`}
                              className="flex size-7 cursor-pointer items-center justify-center rounded-[6px] bg-[#FEE2E2] text-xs font-semibold text-[#DC2626] transition hover:bg-red-200 active:scale-95 disabled:opacity-40"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {order.notes && (
                  <div className="border-specular-neutral mt-1 flex flex-col gap-1 rounded-[10px] bg-[#FAFAFA] p-3 dark:bg-zinc-800/40">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#71717A] dark:text-zinc-400">
                      <ChefHat className="size-3.5" />
                      <span>Catatan Order</span>
                    </div>
                    <p className="text-[12px] leading-relaxed text-[#18181B] dark:text-zinc-200">
                      {order.notes}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {quickAddMenus.length > 0 && (
              <div className="border-specular-status mt-4 flex flex-wrap items-center gap-2 rounded-[10px] bg-[#F0FDF4] px-4 py-2.5 [--specular-color:#22C55E] dark:bg-emerald-950/30">
                <span className="flex items-center gap-1 text-[12px] font-semibold text-[#166534] dark:text-emerald-400">
                  <Zap className="size-3.5 fill-current" />
                  <span>Tambah Cepat:</span>
                </span>

                {quickAddMenus.map((menu) => (
                  <button
                    key={menu.id}
                    type="button"
                    disabled={quickAddMutation.isPending}
                    onClick={() => quickAddMutation.mutate({ menuId: menu.id, name: menu.name })}
                    className="border-specular-status cursor-pointer rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-[#166534] tabular-nums shadow-2xs transition [--specular-color:#22C55E] hover:bg-emerald-50 active:scale-95 disabled:opacity-50"
                  >
                    + {menu.name} ({formatIdr(menu.price)})
                  </button>
                ))}
              </div>
            )}
          </main>

          <aside className="flex w-[420px] shrink-0 flex-col gap-3.5 overflow-y-auto border-l border-[#E4E4E7] bg-white p-5 xl:w-[500px] xl:p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="border-specular-neutral flex flex-col gap-1.5 rounded-[10px] bg-[#FAFAFA] p-3 xl:p-4 dark:bg-zinc-800/40">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-[#18181B] dark:text-zinc-100">
                  Informasi Meja &amp; Sesi
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-2.5 py-1 text-xs font-medium text-[#92400E]">
                  <Users className="size-3.5" />
                  <span>{order.dining_table?.status_label ?? "Aktif"}</span>
                </span>
              </div>
              <span className="text-[12px] font-medium text-[#27272A] dark:text-zinc-200">
                Order: {order.code} · Meja {tableCode}
              </span>
              <span className="text-[11px] text-[#71717A] dark:text-zinc-400">
                Dibuka oleh: {order.opened_by?.name ?? "Staff"} ·{" "}
                {new Date(order.created_at).toLocaleTimeString("id-ID", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>

            <div className="border-specular-neutral flex flex-col gap-2 rounded-[10px] bg-[#FAFAFA] p-3 xl:p-4 dark:bg-zinc-800/40">
              <span className="text-[13px] font-semibold text-[#18181B] dark:text-zinc-100">
                Ringkasan Pembayaran
              </span>

              <div className="space-y-1.5 text-[12px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#71717A]">Subtotal ({visibleItems.length} item)</span>
                  <span className="font-medium text-[#18181B] tabular-nums">
                    {formatIdr(order.subtotal)}
                  </span>
                </div>
                {order.discount_amount > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-[#71717A]">Diskon</span>
                    <span className="font-medium text-[#059669] tabular-nums">
                      -{formatIdr(order.discount_amount)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-[#71717A]">
                    Service Charge ({order.service_charge_percent}%)
                  </span>
                  <span className="font-medium text-[#71717A] tabular-nums">
                    +{formatIdr(order.service_charge_amount)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#71717A]">Pajak Resto ({order.tax_percent}%)</span>
                  <span className="font-medium text-[#71717A] tabular-nums">
                    +{formatIdr(order.tax_amount)}
                  </span>
                </div>
              </div>

              <div className="mt-1 flex items-center justify-between border-t border-[#E4E4E7] pt-2 dark:border-zinc-700">
                <span className="text-[14px] font-semibold text-[#18181B] dark:text-zinc-100">
                  Total Akhir
                </span>
                <span className="text-[20px] font-semibold text-[#18181B] tabular-nums dark:text-zinc-100">
                  {formatIdr(order.total_amount)}
                </span>
              </div>
            </div>

            <Link
              href={`/pos/bayar?orderId=${order.id}` as Route}
              className="border-specular-primary flex h-[48px] w-full items-center justify-center rounded-[10px] bg-[#18181B] bg-gradient-to-r from-[#52525B] to-[#0A0A0A] text-[13px] font-semibold text-white shadow-xs transition hover:opacity-95 active:scale-[0.99]"
            >
              Lanjut ke Pembayaran ({formatIdr(order.total_amount)})
            </Link>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={async () => {
                  try {
                    const res = await printOrderReceipt(order.id);
                    toastAction(
                      "print",
                      res.dispatched ? "Bill dikirim ke Print Agent" : "Preview cetak bill dibuka",
                    );
                  } catch (err) {
                    toast.error(toApiError(err).message);
                  }
                }}
                className="border-specular-neutral flex h-9 cursor-pointer items-center justify-center rounded-lg bg-white px-3 text-xs font-medium text-zinc-800 hover:bg-zinc-50"
              >
                Cetak Bill / Struk
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    const res = await reprintOrderStationTicket(order.id);
                    toast.info(
                      res.dispatched
                        ? `Tiket ${res.stations.join(", ")} dikirim ulang ke Print Agent`
                        : "Print Agent nonaktif (PRINT_AGENT_ENABLED=false) — pantau di KDS/BDS",
                    );
                  } catch (err) {
                    toast.error(toApiError(err).message);
                  }
                }}
                className="border-specular-neutral flex h-9 cursor-pointer items-center justify-center rounded-lg bg-white px-3 text-xs font-medium text-zinc-800 hover:bg-zinc-50"
              >
                Cetak Tiket KOT
              </button>
            </div>

            <div className="border-urgent-solid flex flex-col gap-2.5 rounded-xl bg-[#FEF2F2] p-3.5 xl:p-4 dark:bg-red-950/20">
              <div>
                <span className="text-[13px] font-semibold text-[#991B1B]">
                  Batalkan Pesanan Meja {tableCode}
                </span>
                <p className="mt-0.5 text-[11px] text-[#B91C1C]">
                  Pilih alasan pembatalan resmi untuk pencatatan audit kasir:
                </p>
              </div>

              <div className="space-y-2 text-[12px]">
                {VOID_REASONS.map((reason) => {
                  const isSelected = selectedVoidReason === reason;
                  return (
                    <button
                      key={reason}
                      type="button"
                      onClick={() => setSelectedVoidReason(reason)}
                      className="flex w-full cursor-pointer items-center gap-2 text-left transition"
                    >
                      <div
                        className={`flex size-3.5 shrink-0 items-center justify-center rounded-full border-[1.5px] ${
                          isSelected ? "border-[#DC2626]" : "border-[#FCA5A5]"
                        }`}
                      >
                        {isSelected && <div className="size-1.5 rounded-full bg-[#DC2626]" />}
                      </div>
                      <span className="text-[#991B1B]">{reason}</span>
                    </button>
                  );
                })}
              </div>

              <input
                type="text"
                value={voidNote}
                onChange={(e) => setVoidNote(e.target.value)}
                placeholder="Catatan pembatalan..."
                className="border-urgent-solid h-9 w-full rounded-md bg-white px-3 text-xs text-[#991B1B] shadow-2xs outline-hidden placeholder:text-[#F87171]"
              />

              {!isSupervisorOrAdmin && (
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={8}
                  value={supervisorPin}
                  onChange={(e) => setSupervisorPin(e.target.value.replace(/\D/g, ""))}
                  placeholder="PIN Otorisasi Supervisor/Admin (4–8 digit)"
                  className="border-urgent-solid h-9 w-full rounded-md bg-white px-3 font-mono text-xs tracking-widest text-[#991B1B] shadow-2xs outline-hidden placeholder:tracking-normal placeholder:text-[#F87171]"
                />
              )}

              <button
                type="button"
                onClick={() => cancelOrderMutation.mutate()}
                disabled={
                  cancelOrderMutation.isPending ||
                  (!isSupervisorOrAdmin && !/^\d{4,8}$/.test(supervisorPin))
                }
                className="flex h-[38px] w-full cursor-pointer items-center justify-center rounded-lg bg-[#DC2626] text-[13px] font-semibold text-white shadow-xs transition hover:bg-[#B91C1C] active:scale-[0.99] disabled:opacity-50"
              >
                {cancelOrderMutation.isPending ? "Membatalkan..." : "Konfirmasi Batal Pesanan"}
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
