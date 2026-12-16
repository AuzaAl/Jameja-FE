"use client";

import Link from "next/link";
import type { Route } from "next";
import {
  Bell,
  CheckCircle2,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  Receipt,
} from "lucide-react";

import { useQrRoute } from "@/features/customer/qr-context";
import { useQrSessionGuard } from "@/features/customer/use-qr-session-guard";

export interface OrderStatusViewProps {
  tableId: string;
}

export function OrderStatusView({ tableId }: OrderStatusViewProps) {
  const qrRoute = useQrRoute(tableId);
  const { sessionQuery, isExpiredOrInvalid } = useQrSessionGuard(tableId, {
    refetchInterval: 15_000,
  });

  if (isExpiredOrInvalid) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#FAFAFA] px-6 text-center text-sm text-[#71717A]">
        Sesi meja berakhir. Mengalihkan...
      </div>
    );
  }

  const serverSession = sessionQuery.data?.session ?? null;
  const tableCode = sessionQuery.data?.table.code ?? qrRoute.tableCode;
  const orderStatus = (serverSession?.status ?? "new").toLowerCase();

  const isPreparing = orderStatus === "preparing";
  const isReadyOrServed =
    orderStatus === "ready" || orderStatus === "served" || orderStatus === "paid";

  const createdTime = serverSession?.created_at
    ? new Date(serverSession.created_at).toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const displayItems = (serverSession?.items ?? []).map((it) => {
    const s = it.status.toLowerCase();
    const dotColor =
      s === "served" || s === "paid"
        ? "bg-[#10B981]"
        : s === "ready"
          ? "bg-[#2563EB]"
          : "bg-[#F59E0B]";
    const label =
      it.status_label ??
      (s === "served" || s === "paid"
        ? "Disajikan"
        : s === "ready"
          ? "Siap Diantar"
          : s === "preparing"
            ? "Disiapkan"
            : "Diterima");

    return {
      id: String(it.id),
      name: it.menu_name,
      qty: it.quantity,
      notes: it.notes,
      dotColor,
      label,
    };
  });

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] pb-28 text-[#09090B]">
      <header className="relative flex h-14 items-center justify-between bg-white px-4">
        <Link
          href={qrRoute.buildPath("menu") as Route}
          className="flex size-9 items-center justify-center rounded-full text-[#09090B] transition-transform active:scale-90"
          aria-label="Kembali ke Menu"
        >
          <ChevronLeft className="size-6 text-[#09090B]" />
        </Link>
        <h1 className="text-[17px] font-semibold text-[#09090B]">Status Pesanan</h1>
        <div className="size-9" />
      </header>

      <main className="flex-1 space-y-4 px-4 pt-3">
        {sessionQuery.isPending ? (
          <div className="h-[180px] animate-pulse rounded-[16px] bg-zinc-200/60" />
        ) : !serverSession ? (
          <div className="border-specular-neutral rounded-[16px] bg-white p-6 text-center shadow-2xs">
            <h2 className="text-[15px] font-semibold text-[#09090B]">Belum Ada Pesanan Aktif</h2>
            <p className="mt-1 text-[12.5px] text-[#71717A]">
              Pilih menu favorit Anda untuk mulai memesan dari Meja {tableCode}.
            </p>
            <Link
              href={qrRoute.buildPath("menu") as Route}
              className="mt-4 inline-flex h-[40px] items-center justify-center rounded-xl bg-[#18181B] px-5 text-[13px] font-semibold text-white"
            >
              Lihat Menu
            </Link>
          </div>
        ) : (
          <>
            <section className="border-specular-neutral rounded-[16px] bg-white p-4 shadow-2xs">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[15px] font-semibold text-[#09090B]">
                  Progres Dapur &amp; Bar
                </h2>
                <span className="font-mono text-[11.5px] font-medium text-[#71717A]">
                  {serverSession.code}
                </span>
              </div>

              <div className="mt-3.5 space-y-3">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#09090B]" />
                  <div className="flex min-w-0 flex-col">
                    <span className="text-[13.5px] font-semibold text-[#09090B]">
                      Pesanan Diterima
                    </span>
                    <span className="mt-0.5 text-[12px] text-[#71717A]">
                      {createdTime ? `Pukul ${createdTime} WIB · ` : ""}Meja {tableCode}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <ChefHat
                    className={`mt-0.5 size-5 shrink-0 ${
                      isPreparing || isReadyOrServed ? "text-[#09090B]" : "text-zinc-300"
                    }`}
                  />
                  <div className="flex min-w-0 flex-col">
                    <span
                      className={`text-[13.5px] font-semibold ${
                        isPreparing || isReadyOrServed ? "text-[#09090B]" : "text-[#71717A]"
                      }`}
                    >
                      Disiapkan di Dapur &amp; Bar
                    </span>
                    <span className="mt-0.5 text-[12px] text-[#71717A]">
                      {isReadyOrServed
                        ? "Hidangan telah selesai disiapkan"
                        : isPreparing
                          ? "Tim dapur sedang menyiapkan pesanan Anda"
                          : "Menunggu giliran persiapan di dapur"}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock
                    className={`mt-0.5 size-5 shrink-0 ${
                      isReadyOrServed ? "text-[#09090B]" : "text-zinc-300"
                    }`}
                  />
                  <div className="flex min-w-0 flex-col">
                    <span
                      className={`text-[13.5px] font-semibold ${
                        isReadyOrServed ? "text-[#09090B]" : "text-[#71717A]"
                      }`}
                    >
                      {orderStatus === "served" || orderStatus === "paid"
                        ? `Disajikan ke Meja ${tableCode}`
                        : `Siap Diantar ke Meja ${tableCode}`}
                    </span>
                    <span className="mt-0.5 text-[12px] text-[#71717A]">
                      {orderStatus === "served" || orderStatus === "paid"
                        ? "Selamat menikmati hidangan Anda"
                        : orderStatus === "ready"
                          ? "Pelayan sedang mengantar pesanan Anda"
                          : "Akan diantar segera setelah siap"}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-[15px] font-semibold text-[#09090B]">Daftar Hidangan</h2>
                <span className="text-[12px] text-[#71717A]">{displayItems.length} item</span>
              </div>

              <div className="border-specular-neutral divide-y divide-[#F4F4F5] overflow-hidden rounded-[14px] bg-white shadow-2xs">
                {displayItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex min-h-[48px] items-center justify-between gap-3 px-3.5 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-medium text-[#09090B]">
                        {item.qty}× {item.name}
                      </span>
                      {item.notes && (
                        <span className="block truncate text-[11.5px] text-[#71717A]">
                          {item.notes}
                        </span>
                      )}
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-medium whitespace-nowrap text-[#3F3F46]">
                      <span className={`size-1.5 rounded-full ${item.dotColor}`} />
                      <span>{item.label}</span>
                    </span>
                  </div>
                ))}
              </div>

              {/* Clean Plain-White Bill Action Row — no mint-green circle behind icon */}
              <Link
                href={qrRoute.buildPath("bill") as Route}
                className="border-specular-neutral mt-3 flex items-center justify-between rounded-[14px] bg-white p-3.5 shadow-2xs transition-colors hover:bg-zinc-50 active:scale-98"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="border-specular-neutral flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#18181B]">
                    <Receipt className="size-4.5" />
                  </div>
                  <div className="min-w-0 text-left">
                    <span className="block truncate text-[13.5px] font-semibold text-[#09090B]">
                      Lihat Tagihan Meja
                    </span>
                    <p className="truncate text-[11.5px] text-[#71717A]">
                      Total Rp {serverSession.total_amount.toLocaleString("id-ID")} · Pilih
                      pembayaran
                    </p>
                  </div>
                </div>
                <ChevronRight className="size-4 shrink-0 text-zinc-400" />
              </Link>
            </section>
          </>
        )}
      </main>

      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="border-specular-neutral pointer-events-auto flex min-h-[62px] w-full items-center justify-between gap-2.5 rounded-[16px] bg-white px-3 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          <Link
            href={qrRoute.buildPath("panggil") as Route}
            className="border-specular-neutral flex h-[44px] flex-1 items-center justify-center gap-1.5 rounded-[12px] bg-white px-3 text-[13px] font-semibold whitespace-nowrap text-[#09090B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
          >
            <Bell className="size-4 shrink-0 text-[#09090B]" />
            <span>Panggil Pelayan</span>
          </Link>

          <Link
            href={qrRoute.buildPath("menu") as Route}
            className="border-specular-status flex h-[44px] flex-1 items-center justify-center gap-1.5 rounded-[12px] bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] px-3 text-[13px] font-semibold whitespace-nowrap text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all [--specular-color:#F59E0B] hover:brightness-105 active:scale-95"
          >
            <Plus className="size-4 shrink-0 text-white" />
            <span>Tambah Menu</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
