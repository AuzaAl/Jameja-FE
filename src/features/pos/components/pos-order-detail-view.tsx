"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { MotionConfig } from "motion/react";
import {
  ArrowRightLeft,
  CheckCircle2,
  ChefHat,
  ChevronDown,
  ChevronLeft,
  Clock,
  CreditCard,
  Plus,
  Printer,
  Receipt,
  ShieldAlert,
  Trash2,
  Users,
} from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { BillSummaryBreakdown } from "@/components/shared/bill-summary-breakdown";
import { OrderItemRow } from "@/components/shared/order-item-row";
import { Separator } from "@/components/ui/separator";
import { fetchMenus, resolveMenuImageUrl, type MenuDto } from "@/features/admin/menu/api";
import { authService } from "@/features/auth/api";
import { useSession } from "@/features/auth/hooks";
import { toApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { printOrderReceipt, reprintOrderStationTicket } from "@/lib/thermal-print";
import { toastAction } from "@/lib/toast-action";
import { useUiStore } from "@/stores/ui-store";
import {
  cancelOrder,
  closeTableSession,
  fetchOrderDetail,
  fetchOrders,
  voidOrderItem,
} from "../api";
import { PosWindowTitleBar } from "./pos-window-title-bar";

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
  const sidebarOpen = useUiStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUiStore((s) => s.setSidebarOpen);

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

  const [isCancelOpen, setIsCancelOpen] = useState(false);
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

  const menusById = useMemo(() => {
    const map = new Map<number, MenuDto>();
    for (const menu of menusQuery.data ?? []) {
      map.set(menu.id, menu);
    }
    return map;
  }, [menusQuery.data]);

  const kitchenProgress = useMemo(() => {
    let pendingOrCooking = 0;
    let readyOrServed = 0;
    for (const item of visibleItems) {
      const st = item.status.toLowerCase();
      if (st === "ready" || st === "served" || st === "paid") {
        readyOrServed += 1;
      } else {
        pendingOrCooking += 1;
      }
    }
    return { pendingOrCooking, readyOrServed };
  }, [visibleItems]);

  const invalidateOrderAndTables = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.all }),
    ]);
  };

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
  const isBilledStatus =
    order?.status?.toLowerCase() === "billed" ||
    order?.dining_table?.status?.toLowerCase() === "billed";
  const allDishesCompleted = visibleItems.length > 0 && kitchenProgress.pendingOrCooking === 0;

  const closeTableMutation = useMutation({
    mutationFn: async () => {
      if (!order?.dining_table_id) throw new Error("Meja tidak ditemukan.");
      return closeTableSession(order.dining_table_id, "Checkout selesai dari detail pesanan");
    },
    onSuccess: async () => {
      await invalidateOrderAndTables();
      toastAction("save", `Meja ${tableCode} ditutup & kembali tersedia`);
      router.push("/pos" as Route);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const isOrderPaid = order?.payment_status === "paid";
  const canClosePaidTable = Boolean(
    order && isOrderPaid && order.status !== "paid" && order.dining_table_id,
  );

  const mascotAccent = useMemo(() => {
    if (visibleItems.length === 0) {
      return {
        src: "/images/cat-chef-empty-pot.png",
        alt: "Koki Kucing Menunggu Pesanan",
        title: "Belum ada hidangan masuk ke dapur",
        subtitle: "Klik + Tambah Menu untuk mulai memasukkan pesanan tamu.",
      };
    }
    if (isBilledStatus) {
      return {
        src: "/images/cat-chef-cash.png",
        alt: "Koki Kucing Siap Terima Pembayaran",
        title: "Tagihan siap diproses di kasir",
        subtitle: `${visibleItems.length} item tercatat · Silakan lanjut ke pembayaran.`,
      };
    }
    if (allDishesCompleted) {
      return {
        src: "/images/cat-chef-success.png",
        alt: "Koki Kucing Hidangan Siap",
        title: "Semua hidangan selesai disiapkan",
        subtitle: `${kitchenProgress.readyOrServed} item siap disajikan atau sudah di meja.`,
      };
    }
    return {
      src: "/images/cat-chef-cooking.png",
      alt: "Koki Kucing Sedang Memasak",
      title: `${kitchenProgress.pendingOrCooking} item sedang diproses di Dapur & Bar`,
      subtitle:
        kitchenProgress.readyOrServed > 0
          ? `${kitchenProgress.readyOrServed} item lainnya sudah siap saji.`
          : "Pantau progres langsung dari KDS/BDS atau cetak ulang tiket KOT.",
    };
  }, [
    allDishesCompleted,
    isBilledStatus,
    kitchenProgress.pendingOrCooking,
    kitchenProgress.readyOrServed,
    visibleItems.length,
  ]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-white select-none dark:bg-zinc-950">
        <PosWindowTitleBar
          title={`Detail Order ${orderCodeDisplay} · Meja ${tableCode}`}
          isSidebarOpen={sidebarOpen}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        {orderQuery.isError ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-[#F8F8FA] p-8 text-center dark:bg-zinc-950">
            <div className="border-specular-neutral flex flex-col items-center rounded-2xl bg-white p-8 shadow-2xs dark:bg-zinc-900">
              <Image
                src="/images/cat-chef-failed.png"
                alt="Gagal memuat detail pesanan"
                width={96}
                height={96}
                className="mb-3 size-24 object-contain"
              />
              <p className="text-[15px] font-semibold text-[#09090B] dark:text-zinc-100">
                Gagal memuat detail pesanan
              </p>
              <p className="mt-1 max-w-sm text-[13px] text-[#71717A]">
                {toApiError(orderQuery.error).message}
              </p>
              <Link
                href="/pos"
                className="border-specular-primary mt-5 inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-gradient-to-br from-[#525252] to-[#0A0A0A] px-4 text-[13px] font-semibold text-white shadow-xs transition hover:opacity-95"
              >
                <ChevronLeft className="size-4" />
                <span>Kembali ke Denah Meja</span>
              </Link>
            </div>
          </div>
        ) : !order ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-[#F8F8FA] p-8 text-center dark:bg-zinc-950">
            <Image
              src={
                resolvedOrderId === null && !activeOrdersFallbackQuery.isLoading
                  ? "/images/cat-chef-empty.png"
                  : "/images/cat-chef-waiting.png"
              }
              alt="Koki Kucing JaMeja"
              width={104}
              height={104}
              className="size-26 object-contain"
            />
            <p className="text-[14px] font-semibold text-[#09090B] dark:text-zinc-100">
              {resolvedOrderId === null && !activeOrdersFallbackQuery.isLoading
                ? "Belum ada pesanan aktif yang dipilih"
                : "Memuat detail pesanan..."}
            </p>
            {resolvedOrderId === null && !activeOrdersFallbackQuery.isLoading && (
              <Link
                href="/pos"
                className="border-specular-neutral mt-1 inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-white px-4 text-xs font-semibold text-[#18181B] shadow-2xs hover:bg-zinc-50"
              >
                <ChevronLeft className="size-3.5" />
                <span>Pilih Meja di Denah</span>
              </Link>
            )}
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
            {/* Left Main Workspace: Pure Order Overview */}
            <main className="flex min-w-0 flex-1 flex-col gap-4 bg-[#F8F8FA] p-5 lg:overflow-y-auto xl:p-6 dark:bg-zinc-950/60">
              {/* Top Workspace Header */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <Link
                    href="/pos"
                    title="Kembali ke Denah Meja"
                    className="border-specular-neutral inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-white text-[#18181B] shadow-2xs transition hover:bg-zinc-50 active:scale-95 dark:bg-zinc-900 dark:text-zinc-100"
                  >
                    <ChevronLeft className="size-4" />
                  </Link>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="text-[18px] font-semibold tracking-[-0.02em] text-[#09090B] dark:text-zinc-100">
                        Meja {tableCode}
                      </h1>
                      <span className="rounded-[6px] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#4D4D57] tabular-nums shadow-2xs dark:bg-zinc-800 dark:text-zinc-300">
                        {order.code}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12px] font-medium text-[#71717A] tabular-nums dark:text-zinc-400">
                      {visibleItems.length} item · {order.status_label ?? order.status}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!isOrderPaid && (
                    <Link
                      href={`/pos/order/${order.id}/tambah-item` as Route}
                      className="border-specular-primary inline-flex h-[36px] items-center justify-center gap-1.5 rounded-[10px] bg-gradient-to-br from-[#525252] to-[#0A0A0A] px-4 text-[13px] font-semibold text-white shadow-xs transition hover:opacity-95 active:scale-95"
                    >
                      <Plus className="size-3.5 stroke-[2.5]" />
                      <span>Tambah Menu</span>
                    </Link>
                  )}

                  <Link
                    href="/pos/meja/pindah-meja"
                    className="border-specular-neutral inline-flex h-[36px] items-center justify-center gap-1.5 rounded-[10px] bg-white px-3.5 text-[13px] font-semibold text-[#18181B] shadow-2xs transition hover:bg-zinc-50 active:scale-95 dark:bg-zinc-800 dark:text-zinc-200"
                  >
                    <ArrowRightLeft className="size-3.5 text-[#71717A]" />
                    <span>Pindah Meja</span>
                  </Link>
                </div>
              </div>

              {/* Single Calm Station Telemetry Bar + Mascot Accent */}
              <div className="border-specular-neutral flex items-center justify-between gap-3 rounded-[14px] bg-white px-4 py-3 shadow-2xs dark:bg-zinc-900">
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="border-specular-neutral relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-[#F8F8FA] p-1 dark:bg-zinc-800">
                    <Image
                      src={mascotAccent.src}
                      alt={mascotAccent.alt}
                      width={40}
                      height={40}
                      className="size-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-[#09090B] dark:text-zinc-100">
                      {mascotAccent.title}
                    </p>
                    <p className="mt-0.5 truncate text-[12px] text-[#64748B] dark:text-zinc-400">
                      {mascotAccent.subtitle}
                    </p>
                  </div>
                </div>

                <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
                  {kitchenProgress.pendingOrCooking > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#FEF3C7] px-2.5 py-1 text-[11px] font-semibold text-[#92400E] tabular-nums">
                      <Clock className="size-3" />
                      <span>{kitchenProgress.pendingOrCooking} Diproses</span>
                    </span>
                  )}
                  {kitchenProgress.readyOrServed > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#ECFDF5] px-2.5 py-1 text-[11px] font-semibold text-[#065F46] tabular-nums">
                      <CheckCircle2 className="size-3" />
                      <span>{kitchenProgress.readyOrServed} Siap</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Order Items Card */}
              <section className="border-specular-neutral flex flex-col gap-3 rounded-[16px] bg-white p-4 shadow-2xs xl:p-5 dark:bg-zinc-900">
                <div className="flex items-center justify-between">
                  <h2 className="text-[13px] font-semibold text-[#09090B] dark:text-zinc-100">
                    Daftar Item Pesanan ({visibleItems.length})
                  </h2>
                  <span className="text-[11.5px] font-medium text-[#71717A] tabular-nums">
                    Subtotal: {formatIdr(order.subtotal)}
                  </span>
                </div>

                {visibleItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-[12px] bg-[#FAFAFA] px-4 py-10 text-center dark:bg-zinc-800/40">
                    <Image
                      src="/images/cat-chef-empty-pot.png"
                      alt="Pesanan kosong"
                      width={88}
                      height={88}
                      className="mb-2 size-22 object-contain"
                    />
                    <p className="text-[13.5px] font-semibold text-[#09090B] dark:text-zinc-100">
                      Belum ada item pada order ini
                    </p>
                    <p className="mt-1 text-[12px] text-[#71717A]">
                      Tambahkan hidangan melalui tombol &ldquo;Tambah Menu&rdquo; di atas.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5">
                    {visibleItems.map((item) => {
                      const st = item.status.toLowerCase();
                      const linkedMenu = item.menu_id ? menusById.get(item.menu_id) : undefined;
                      const itemImageUrl = resolveMenuImageUrl(linkedMenu, item.station, item.id);
                      const stationLabel =
                        item.station_label ?? (item.station === "bar" ? "Bar" : "Dapur");

                      return (
                        <OrderItemRow
                          key={item.id}
                          name={item.menu_name}
                          priceText={`${item.quantity}× ${formatIdr(item.unit_price)}`}
                          imageUrl={itemImageUrl}
                          modifierText={`Stasiun ${stationLabel}`}
                          note={item.notes ?? undefined}
                          className="bg-[#FAFAFA]/70"
                          quantitySlot={
                            <div className="flex items-center gap-2">
                              {st === "ready" ? (
                                <span className="inline-flex items-center gap-1 rounded-[6px] bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-semibold text-[#065F46]">
                                  <CheckCircle2 className="size-3" />
                                  <span>{item.status_label ?? "Siap"}</span>
                                </span>
                              ) : st === "served" || st === "paid" ? (
                                <span className="inline-flex items-center gap-1 rounded-[6px] bg-[#F4F4F5] px-2 py-0.5 text-[11px] font-medium text-[#52525B]">
                                  <Receipt className="size-3" />
                                  <span>{item.status_label ?? "Disajikan"}</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-[6px] bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-semibold text-[#92400E]">
                                  <Clock className="size-3" />
                                  <span>{item.status_label ?? "Diproses"}</span>
                                </span>
                              )}

                              <span className="min-w-[82px] text-right text-[13.5px] font-semibold text-[#09090B] tabular-nums dark:text-zinc-100">
                                {formatIdr(item.line_total)}
                              </span>

                              <button
                                type="button"
                                disabled={voidItemMutation.isPending}
                                onClick={() =>
                                  voidItemMutation.mutate({
                                    itemId: item.id,
                                    name: item.menu_name,
                                  })
                                }
                                title={`Void ${item.menu_name}`}
                                aria-label={`Void ${item.menu_name}`}
                                className="border-specular-neutral flex size-7 cursor-pointer items-center justify-center rounded-[8px] bg-white text-[#BE123C] shadow-2xs transition hover:bg-rose-50 active:scale-95 disabled:opacity-40 dark:bg-zinc-900"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            </div>
                          }
                        />
                      );
                    })}
                  </div>
                )}

                {order.notes && (
                  <div className="border-specular-neutral mt-1 flex items-start gap-2.5 rounded-[10px] bg-[#F8F8FA] p-3 dark:bg-zinc-800/40">
                    <ChefHat className="mt-0.5 size-4 shrink-0 text-[#71717A]" />
                    <div className="min-w-0">
                      <span className="text-[11px] font-semibold text-[#71717A] dark:text-zinc-400">
                        Catatan Order
                      </span>
                      <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#09090B] dark:text-zinc-200">
                        {order.notes}
                      </p>
                    </div>
                  </div>
                )}
              </section>
            </main>

            {/* Right Unified Receipt & Action Dock */}
            <aside className="flex w-full shrink-0 flex-col gap-3.5 border-t border-[#E4E4E7] bg-white p-5 lg:w-[390px] lg:overflow-y-auto lg:border-t-0 lg:border-l xl:w-[420px] xl:p-6 dark:border-zinc-800 dark:bg-zinc-900">
              {/* Unified Receipt Card: Compact Session Meta + Breakdown */}
              <div className="border-specular-neutral flex flex-col gap-3 rounded-[14px] bg-[#FAFAFA] p-4 dark:bg-zinc-800/40">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
                      RINGKASAN TAGIHAN
                    </span>
                    <p className="mt-0.5 text-[13px] font-semibold text-[#09090B] dark:text-zinc-100">
                      Meja {tableCode} · {order.opened_by?.name ?? "Staff"}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-[6px] bg-[#FEF3C7] px-2 py-1 text-[11px] font-semibold text-[#92400E] tabular-nums">
                    <Users className="size-3" />
                    <span>
                      {new Date(order.created_at).toLocaleTimeString("id-ID", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </span>
                </div>

                <Separator />

                <BillSummaryBreakdown
                  subtotal={Number(order.subtotal ?? 0)}
                  subtotalLabel={`Subtotal (${visibleItems.length} item)`}
                  discount={Number(order.discount_amount ?? 0)}
                  discountLabel="Diskon"
                  serviceCharge={Number(order.service_charge_amount ?? 0)}
                  serviceChargePercent={Number(order.service_charge_percent ?? 0)}
                  tax={Number(order.tax_amount ?? 0)}
                  taxPercent={Number(order.tax_percent ?? 0)}
                  totalDue={Number(order.total_amount ?? 0)}
                  totalLabel="Total Akhir"
                  taxIncludedHint="termasuk pajak & layanan"
                  formatMoney={formatIdr}
                />
              </div>

              {/* Primary Payment / Close Table CTA */}
              {canClosePaidTable ? (
                <button
                  type="button"
                  disabled={closeTableMutation.isPending}
                  onClick={() => closeTableMutation.mutate()}
                  className="border-specular-primary flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-gradient-to-br from-[#525252] to-[#0A0A0A] px-4 text-[13px] font-semibold text-white shadow-xs transition hover:opacity-95 active:scale-[0.99] disabled:opacity-60"
                >
                  <CheckCircle2 className="size-4" />
                  <span>
                    {closeTableMutation.isPending
                      ? "Menutup Meja..."
                      : `Tutup Meja ${tableCode} (Lunas)`}
                  </span>
                </button>
              ) : isOrderPaid ? (
                <div className="flex h-[48px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#ECFDF5] px-4 text-[13px] font-semibold text-[#065F46]">
                  <CheckCircle2 className="size-4" />
                  <span>Tagihan Sudah Lunas &amp; Ditutup</span>
                </div>
              ) : (
                <Link
                  href={`/pos/bayar?orderId=${order.id}` as Route}
                  className="border-specular-primary flex h-[48px] w-full items-center justify-center gap-2 rounded-[10px] bg-gradient-to-br from-[#525252] to-[#0A0A0A] px-4 text-[13px] font-semibold text-white shadow-xs transition hover:opacity-95 active:scale-[0.99]"
                >
                  <CreditCard className="size-4" />
                  <span>Lanjut ke Pembayaran ({formatIdr(order.total_amount)})</span>
                </Link>
              )}

              {/* Print Actions */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const res = await printOrderReceipt(order.id);
                      toastAction(
                        "print",
                        res.dispatched
                          ? "Bill dikirim ke Print Agent"
                          : "Preview cetak bill dibuka",
                      );
                    } catch (err) {
                      toast.error(toApiError(err).message);
                    }
                  }}
                  className="border-specular-neutral flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] bg-white px-3 text-xs font-medium text-[#18181B] shadow-2xs transition hover:bg-zinc-50 active:scale-95"
                >
                  <Printer className="size-3.5 text-[#71717A]" />
                  <span>Cetak Bill / Struk</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const res = await reprintOrderStationTicket(order.id);
                      toast.info(
                        res.dispatched
                          ? `Tiket ${res.stations.join(", ")} dikirim ulang ke Print Agent`
                          : "Bridge printer thermal belum aktif — pantau di KDS/BDS",
                      );
                    } catch (err) {
                      toast.error(toApiError(err).message);
                    }
                  }}
                  className="border-specular-neutral flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] bg-white px-3 text-xs font-medium text-[#18181B] shadow-2xs transition hover:bg-zinc-50 active:scale-95"
                >
                  <ChefHat className="size-3.5 text-[#71717A]" />
                  <span>Cetak Tiket KOT</span>
                </button>
              </div>

              {/* Collapsible Order Cancellation Disclosure (hidden once paid) */}
              {!isOrderPaid && (
                <div className="mt-auto">
                  <button
                    type="button"
                    aria-expanded={isCancelOpen}
                    onClick={() => setIsCancelOpen((prev) => !prev)}
                    className="border-specular-neutral flex h-9 w-full cursor-pointer items-center justify-between rounded-[10px] bg-white px-3.5 text-[12.5px] font-semibold text-[#BE123C] shadow-2xs transition hover:bg-rose-50/70"
                  >
                    <span className="flex items-center gap-2">
                      <ShieldAlert className="size-3.5" />
                      <span>Batalkan Pesanan (PIN)</span>
                    </span>
                    <ChevronDown
                      className={`size-4 transition-transform ${isCancelOpen ? "rotate-180" : ""}`}
                    />
                  </button>

                  {isCancelOpen && (
                    <div className="mt-2.5 flex flex-col gap-2.5 rounded-[14px] border border-rose-200/90 bg-rose-50/55 p-3.5 dark:border-rose-900/50 dark:bg-red-950/20">
                      <p className="text-[11px] font-medium text-[#BE123C]">
                        Pilih alasan pembatalan resmi untuk audit kasir:
                      </p>

                      <div className="space-y-1.5 text-[12px]">
                        {VOID_REASONS.map((reason) => {
                          const isSelected = selectedVoidReason === reason;
                          return (
                            <button
                              key={reason}
                              type="button"
                              onClick={() => setSelectedVoidReason(reason)}
                              className="flex w-full cursor-pointer items-center gap-2 rounded-md py-0.5 text-left transition hover:bg-rose-100/50"
                            >
                              <div
                                className={`flex size-3.5 shrink-0 items-center justify-center rounded-full border-[1.5px] ${
                                  isSelected ? "border-[#DC2626]" : "border-rose-300"
                                }`}
                              >
                                {isSelected && (
                                  <div className="size-1.5 rounded-full bg-[#DC2626]" />
                                )}
                              </div>
                              <span className="text-[#881337]">{reason}</span>
                            </button>
                          );
                        })}
                      </div>

                      <input
                        type="text"
                        value={voidNote}
                        onChange={(e) => setVoidNote(e.target.value)}
                        placeholder="Catatan pembatalan..."
                        className="h-9 w-full rounded-[8px] border border-rose-200 bg-white px-3 text-xs text-[#881337] shadow-2xs outline-hidden placeholder:text-rose-400 focus:border-[#F43F5E]"
                      />

                      {!isSupervisorOrAdmin && (
                        <input
                          type="password"
                          inputMode="numeric"
                          maxLength={8}
                          value={supervisorPin}
                          onChange={(e) => setSupervisorPin(e.target.value.replace(/\D/g, ""))}
                          placeholder="PIN Otorisasi Supervisor/Admin (4–8 digit)"
                          className="h-9 w-full rounded-[8px] border border-rose-200 bg-white px-3 text-xs tracking-widest text-[#881337] tabular-nums shadow-2xs outline-hidden placeholder:tracking-normal placeholder:text-rose-400 focus:border-[#F43F5E]"
                        />
                      )}

                      <button
                        type="button"
                        onClick={() => cancelOrderMutation.mutate()}
                        disabled={
                          cancelOrderMutation.isPending ||
                          (!isSupervisorOrAdmin && !/^\d{4,8}$/.test(supervisorPin))
                        }
                        className="flex h-[38px] w-full cursor-pointer items-center justify-center rounded-[10px] bg-[#DC2626] text-[13px] font-semibold text-white shadow-xs transition hover:bg-[#B91C1C] active:scale-[0.99] disabled:opacity-50"
                      >
                        {cancelOrderMutation.isPending
                          ? "Membatalkan..."
                          : "Konfirmasi Batal Pesanan"}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </aside>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
