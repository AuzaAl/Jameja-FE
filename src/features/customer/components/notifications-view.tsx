"use client";

import { useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import {
  Bell,
  ChefHat,
  ChevronLeft,
  Receipt,
  ShoppingBag,
  TicketPercent,
  type LucideIcon,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { Separator } from "@/components/ui/separator";
import { fetchQrNotifications, type QrNotificationDto } from "@/features/customer/api";
import { useQrRoute } from "@/features/customer/qr-context";
import { useQrSessionGuard } from "@/features/customer/use-qr-session-guard";

const KIND_ICON_MAP: Record<QrNotificationDto["kind"], LucideIcon> = {
  kitchen: ChefHat,
  order: ShoppingBag,
  service: Bell,
  promo: TicketPercent,
  bill: Receipt,
};

function formatNotifTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

export interface NotificationsViewProps {
  tableId: string;
}

export function NotificationsView({ tableId }: NotificationsViewProps) {
  const router = useRouter();
  const qrRoute = useQrRoute(tableId);
  const { isExpiredOrInvalid, effectiveToken } = useQrSessionGuard(tableId);
  const [readIds, setReadIds] = useState<Record<string, boolean>>({});

  const notifQuery = useQuery({
    queryKey: ["qr-notifications", effectiveToken],
    queryFn: () => fetchQrNotifications(effectiveToken),
    enabled: Boolean(effectiveToken) && !isExpiredOrInvalid,
    retry: false,
  });

  const notifications = notifQuery.data?.notifications ?? [];

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(qrRoute.buildPath("menu") as Route);
    }
  };

  const markAsRead = (id: string) => {
    setReadIds((prev) => ({ ...prev, [id]: true }));
  };

  if (isExpiredOrInvalid) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-white px-6 text-center text-sm text-[#71717A]">
        Sesi meja berakhir. Mengalihkan...
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col bg-white text-[#09090B]">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#F4F4F5] bg-white px-4">
        <button
          type="button"
          onClick={handleBack}
          className="-ml-1 flex size-9 items-center justify-center rounded-full text-[#09090B] transition-all hover:bg-zinc-100 active:scale-95"
          aria-label="Kembali"
        >
          <ChevronLeft className="size-5.5 text-[#09090B]" />
        </button>

        <h1 className="text-[16.5px] font-semibold tracking-tight text-[#09090B]">Notifikasi</h1>

        <div className="size-9" />
      </header>

      <main className="flex-1 px-4 pt-1 pb-8">
        {notifQuery.isPending ? (
          <div className="space-y-3 pt-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-[72px] animate-pulse rounded-xl bg-zinc-100" />
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Bell className="size-8 text-zinc-400" />
            <h2 className="mt-3 text-[15px] font-semibold text-[#09090B]">Belum Ada Notifikasi</h2>
            <p className="mt-1 max-w-[260px] text-[12.5px] text-[#71717A]">
              Pembaruan status pesanan, respons pelayan, dan tagihan meja akan muncul di sini.
            </p>
          </div>
        ) : (
          notifications.map((item) => {
            const Icon = KIND_ICON_MAP[item.kind] ?? Bell;
            const isUnread = !readIds[item.id];
            const href = item.action_path ? qrRoute.buildPath(item.action_path) : null;

            const itemContent = (
              <div className="flex items-start gap-3 py-3.5">
                <div className="border-specular-neutral mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#18181B]">
                  <Icon className="size-[18px] stroke-[1.8]" />
                </div>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[13.5px] font-semibold text-[#09090B]">
                      {item.title}
                    </span>
                    <span className="shrink-0 text-[11px] text-[#A1A1AA] tabular-nums">
                      {formatNotifTime(item.timestamp)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#71717A]">
                    {item.message}
                  </p>
                </div>

                {isUnread && <span className="mt-2 size-2 shrink-0 rounded-full bg-[#18181B]" />}
              </div>
            );

            return (
              <div key={item.id} className="w-full">
                {href ? (
                  <Link
                    href={href as Route}
                    onClick={() => markAsRead(item.id)}
                    className="block rounded-xl px-1 transition-colors hover:bg-zinc-50 active:bg-zinc-100/70"
                  >
                    {itemContent}
                  </Link>
                ) : (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => markAsRead(item.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") markAsRead(item.id);
                    }}
                    className="cursor-pointer rounded-xl px-1 transition-colors hover:bg-zinc-50"
                  >
                    {itemContent}
                  </div>
                )}
                <Separator className="bg-[#F4F4F5]" />
              </div>
            );
          })
        )}
      </main>
    </div>
  );
}
