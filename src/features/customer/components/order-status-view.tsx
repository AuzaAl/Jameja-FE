"use client";

import Link from "next/link";
import type { Route } from "next";
import {
  ChevronLeft,
  CheckCircle2,
  ChefHat,
  Clock,
  Bell,
  Plus,
  Receipt,
  ChevronRight,
} from "lucide-react";

import { useQrSessionGuard } from "@/features/customer/use-qr-session-guard";
import { useCustomerStore } from "@/features/customer/store/customer-store";

const DEFAULT_STATUS_ITEMS: Array<{
  id: string;
  name: string;
  qty: number;
  status: string;
  label: string;
}> = [];

export interface OrderStatusViewProps {
  tableId: string;
}

export function OrderStatusView({ tableId }: OrderStatusViewProps) {
  const { batches, cart } = useCustomerStore();

  const { sessionQuery, isExpiredOrInvalid } = useQrSessionGuard(tableId, {
    refetchInterval: 8000,
  });

  if (isExpiredOrInvalid) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#FAFAFA] px-6 text-center text-sm text-[#71717A]">
        Sesi meja berakhir. Mengalihkan...
      </div>
    );
  }

  const serverSession = sessionQuery.data?.session ?? null;

  const displayItems = (() => {
    if (serverSession?.items && serverSession.items.length > 0) {
      return serverSession.items.map((it) => {
        const s = it.status.toLowerCase();
        const status =
          s === "ready" ? "ready" : s === "served" || s === "paid" ? "served" : "cooking";
        return {
          id: String(it.id),
          name: it.menu_name,
          qty: it.quantity,
          status,
          label:
            it.status_label ??
            (status === "ready"
              ? "Siap Saji"
              : status === "served"
                ? "Sudah Disajikan"
                : "Sedang Dimasak"),
        };
      });
    }

    if (batches.length > 0) {
      const items = batches.flatMap((b) => b.items);
      return items.map((it, idx) => {
        const isLast = idx === items.length - 1;
        const isFirst = idx === 0;
        const status = isFirst ? "cooking" : isLast ? "served" : "ready";
        const label =
          status === "cooking"
            ? "Sedang Dimasak"
            : status === "ready"
              ? "Siap Saji"
              : "Sudah Disajikan";
        return {
          id: it.id || `batch-item-${idx}`,
          name: it.name,
          qty: it.quantity,
          status,
          label,
        };
      });
    }

    if (cart.length > 0) {
      return cart.map((ci, idx) => {
        const status = idx === 0 ? "cooking" : idx === 1 ? "ready" : "served";
        const label =
          status === "cooking"
            ? "Sedang Dimasak"
            : status === "ready"
              ? "Siap Saji"
              : "Sudah Disajikan";
        return {
          id: ci.cartItemId,
          name: ci.menuItem.name,
          qty: ci.quantity,
          status,
          label,
        };
      });
    }

    return DEFAULT_STATUS_ITEMS;
  })();

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#FAFAFA] pb-28 text-[#09090B]">
      <header className="relative flex items-center justify-between bg-white px-4 pt-4 pb-2">
        <Link
          href={`/qr/${tableId}/menu` as Route}
          className="flex size-9 items-center justify-center rounded-full text-[#09090B] transition-transform active:scale-90"
          aria-label="Kembali ke Menu"
        >
          <ChevronLeft className="size-6 text-[#09090B]" />
        </Link>
        <h1 className="text-[17px] font-semibold text-[#09090B]">Status Pesanan</h1>
        <div className="size-9" />
      </header>

      <main className="flex-1 space-y-5 px-4 pt-3">
        <section className="border-specular-neutral rounded-[16px] bg-[#FAFAFA] p-4.5 shadow-2xs">
          <h2 className="text-[15px] font-semibold text-[#09090B]">Progres Alur Dapur</h2>

          <div className="mt-3.5 space-y-2.5">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#09090B]" />
              <div className="flex min-w-0 flex-col">
                <span className="text-[14px] font-semibold text-[#09090B]">
                  Pesanan Diterima Dapur
                </span>
                <span className="mt-0.5 text-[12px] text-[#71717A]">
                  Pukul 19:35 WIB · Meja {tableId} dikonfirmasi
                </span>
              </div>
            </div>

            <div className="border-specular-status my-2 flex items-center gap-3 rounded-[12px] bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_2px_8px_rgba(245,158,11,0.25)] transition-all [--specular-color:#F59E0B]">
              <ChefHat className="size-5 shrink-0 text-white" />
              <div className="flex min-w-0 flex-col">
                <span className="text-[14px] font-semibold text-white">
                  Sedang Dimasak di Dapur
                </span>
                <span className="mt-0.5 text-[12px] text-[#FEF3C7]">
                  Panggang tandoori naan &amp; kuah kari segar
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 size-5 shrink-0 text-[#71717A]" />
              <div className="flex min-w-0 flex-col">
                <span className="text-[14px] font-medium text-[#71717A]">
                  Siap Diantar ke Meja {tableId}
                </span>
                <span className="mt-0.5 text-[12px] text-[#A1A1AA]">
                  Pelayan standby membawakan hidangan
                </span>
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 className="mb-2.5 text-[15px] font-semibold text-[#09090B]">Daftar Hidangan</h2>

          <div className="space-y-2">
            {displayItems.map((item) => (
              <div
                key={item.id}
                className="border-specular-neutral flex h-[44px] w-full items-center justify-between rounded-[12px] bg-white px-3.5 shadow-2xs"
              >
                <span className="truncate pr-2 text-[13.5px] font-medium text-[#09090B]">
                  {item.name} (x{item.qty})
                </span>

                {item.status === "cooking" ? (
                  <span className="shrink-0 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-semibold text-[#F59E0B]">
                    Sedang Dimasak
                  </span>
                ) : item.status === "ready" ? (
                  <span className="shrink-0 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#10B981]">
                    Siap Saji
                  </span>
                ) : (
                  <span className="shrink-0 rounded-full bg-[#F4F4F5] px-2.5 py-0.5 text-[11px] font-semibold text-[#71717A]">
                    Sudah Disajikan
                  </span>
                )}
              </div>
            ))}
          </div>

          <Link
            href={`/qr/${tableId}/bill` as Route}
            className="border-specular-neutral mt-3 flex items-center justify-between rounded-2xl bg-white p-3.5 transition-all hover:bg-zinc-50 active:scale-98"
          >
            <div className="flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Receipt className="size-5" />
              </div>
              <div className="text-left">
                <span className="text-[13.5px] font-semibold text-[#09090B]">
                  Lihat Tagihan Meja
                </span>
                <p className="text-[11.5px] text-zinc-500">
                  Total sementara &amp; metode pembayaran
                </p>
              </div>
            </div>
            <ChevronRight className="size-4 text-zinc-400" />
          </Link>
        </section>
      </main>

      <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
        <div className="border-specular-neutral pointer-events-auto flex h-[62px] w-full items-center justify-between gap-3 rounded-[16px] bg-white px-3 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          <Link
            href={`/qr/${tableId}/panggil` as Route}
            className="border-specular-neutral flex h-[44px] flex-1 items-center justify-center gap-2 rounded-[12px] bg-white text-[13.5px] font-semibold text-[#09090B] shadow-2xs transition-all hover:bg-zinc-50 active:scale-95"
          >
            <Bell className="size-4 text-[#09090B]" />
            <span>Panggil Pelayan</span>
          </Link>

          <Link
            href={`/qr/${tableId}/menu` as Route}
            className="border-specular-status flex h-[44px] flex-1 items-center justify-center gap-1.5 rounded-[12px] bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] text-[13.5px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,158,11,0.25)] transition-all [--specular-color:#F59E0B] hover:brightness-105 active:scale-95"
          >
            <Plus className="size-4 text-white" />
            <span>Tambah Menu</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
