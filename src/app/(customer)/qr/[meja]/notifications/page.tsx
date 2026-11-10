"use client";

import { useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useParams, useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChefHat,
  ShoppingBag,
  Bell,
  TicketPercent,
  Receipt,
  Utensils,
  type LucideIcon,
} from "lucide-react";

interface NotificationItemData {
  id: string;
  category: "Pesanan" | "Layanan Meja" | "Promo Resto" | "Tagihan";
  title: string;
  message: string;
  timestamp: string;
  isUnread: boolean;
  icon: LucideIcon;
  href?: string;
}

export default function NotificationsPage() {
  const router = useRouter();
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-4";
  const formattedTable =
    tableParam.startsWith("T-") && tableParam.length === 3
      ? `T-0${tableParam.slice(2)}`
      : tableParam;

  const [notifications, setNotifications] = useState<NotificationItemData[]>([
    {
      id: "notif-1",
      category: "Pesanan",
      title: "Pesanan Sedang Dimasak di Dapur",
      message: "Chef sedang menyiapkan Butter Chicken Masala & Garlic Naan.",
      timestamp: "14:30",
      isUnread: true,
      icon: ChefHat,
      href: `/qr/${tableParam}/status`,
    },
    {
      id: "notif-2",
      category: "Pesanan",
      title: "Pesanan #JM-2026-0428 Dikonfirmasi",
      message: `Pesanan Meja ${formattedTable} telah dicatat kasir & diteruskan ke dapur.`,
      timestamp: "14:24",
      isUnread: true,
      icon: ShoppingBag,
      href: `/qr/${tableParam}/status`,
    },
    {
      id: "notif-3",
      category: "Layanan Meja",
      title: "Panggilan Pelayan Direspon",
      message: `Staff pelayan sedang menuju Meja ${formattedTable} (Bantuan Sendok & Air).`,
      timestamp: "14:15",
      isUnread: true,
      icon: Bell,
      href: `/qr/${tableParam}/panggil/feedback`,
    },
    {
      id: "notif-4",
      category: "Promo Resto",
      title: "Diskon 20% Happy Hour Dine-in",
      message: "Potongan otomatis untuk menu Signature JaMeja pkl 14:00 - 17:00.",
      timestamp: "13:45",
      isUnread: false,
      icon: TicketPercent,
    },
    {
      id: "notif-5",
      category: "Tagihan",
      title: `Tagihan Meja ${formattedTable} Siap Dibayar`,
      message: "Total Rp 183.000. Bayar mandiri lewat QRIS di HP atau di kasir.",
      timestamp: "13:10",
      isUnread: false,
      icon: Receipt,
      href: `/qr/${tableParam}/bill`,
    },
    {
      id: "notif-6",
      category: "Pesanan",
      title: "Pesanan Batch 1 Selesai Disajikan",
      message: `Semua hidangan pembuka telah diantar ke Meja ${formattedTable}.`,
      timestamp: "12:50",
      isUnread: false,
      icon: Utensils,
      href: `/qr/${tableParam}/status`,
    },
  ]);

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(`/qr/${tableParam}/menu` as Route);
    }
  };

  const markAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isUnread: false } : n)));
  };

  return (
    <div className="flex min-h-dvh flex-col bg-white">
      {/* Header Simple White */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-white px-4">
        <button
          type="button"
          onClick={handleBack}
          className="-ml-1 flex size-9 items-center justify-center rounded-full text-[#09090B] transition-all hover:bg-zinc-100 active:scale-95"
          aria-label="Kembali"
        >
          <ChevronLeft className="size-5.5 text-[#09090B]" />
        </button>

        <h1 className="text-[16.5px] font-semibold tracking-tight text-[#09090B]">Notifikasi</h1>

        {/* Right Spacer */}
        <div className="size-9" />
      </header>

      {/* Notification List */}
      <main className="flex-1 px-4 pt-1 pb-8">
        {notifications.map((item) => {
          const Icon = item.icon;

          const itemContent = (
            <div className="flex items-start gap-3.5 py-3.5">
              {/* Avatar Circle */}
              <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#ECFDF5] text-[#09090B]">
                <Icon className="size-[22px] stroke-[1.8]" />
              </div>

              {/* Text Content */}
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-[15px] leading-tight font-semibold tracking-tight text-[#09090B]">
                  {item.category}
                </span>
                <h2 className="mt-1 text-[13.5px] leading-snug font-medium text-[#18181B]">
                  {item.title}
                </h2>
                <p className="mt-0.5 text-[12.5px] leading-relaxed font-normal text-[#71717A]">
                  {item.message}
                </p>
                <span className="mt-1 text-[11.5px] leading-tight font-normal text-[#A1A1AA]">
                  {item.timestamp}
                </span>
              </div>

              {/* Indicator Wrap */}
              <div className="flex size-4 shrink-0 items-center justify-center pt-1">
                {item.isUnread && <span className="size-[9px] rounded-full bg-[#047857]" />}
              </div>
            </div>
          );

          return (
            <div key={item.id} className="w-full">
              {item.href ? (
                <Link
                  href={item.href as Route}
                  onClick={() => markAsRead(item.id)}
                  className="block rounded-xl transition-colors hover:bg-zinc-50/70 active:bg-zinc-100/70"
                >
                  {itemContent}
                </Link>
              ) : (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => markAsRead(item.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      markAsRead(item.id);
                    }
                  }}
                  className="cursor-pointer rounded-xl transition-colors hover:bg-zinc-50/70 active:bg-zinc-100/70"
                >
                  {itemContent}
                </div>
              )}
              {/* Hairline Divider */}
              <div className="h-px w-full bg-[#F4F4F5]" />
            </div>
          );
        })}
      </main>
    </div>
  );
}
