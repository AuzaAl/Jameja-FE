"use client";

import { useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useParams } from "next/navigation";
import { ArrowLeft, ChefHat, Bell, Sparkles, Receipt, CheckCheck } from "lucide-react";
import { MOCK_CUSTOMER_NOTIFICATIONS } from "@/features/customer/data/mock-menu";

export default function NotificationsPage() {
  const params = useParams();
  const tableParam = (params?.meja as string) || "T-4";
  const [selectedFilter, setSelectedFilter] = useState<string>("Semua");

  const filterOptions = ["Semua", "Dapur", "Layanan", "Promo"];

  const filteredNotifs = MOCK_CUSTOMER_NOTIFICATIONS.filter((n) => {
    if (selectedFilter === "Semua") return true;
    if (selectedFilter === "Dapur") return n.type === "kitchen";
    if (selectedFilter === "Layanan") return n.type === "service";
    if (selectedFilter === "Promo") return n.type === "promo";
    return true;
  });

  const getIcon = (type: string) => {
    switch (type) {
      case "kitchen":
        return <ChefHat className="size-4 text-[#F59E0B]" />;
      case "service":
        return <Bell className="size-4 text-[#3B82F6]" />;
      case "promo":
        return <Sparkles className="size-4 text-[#EC4899]" />;
      case "bill":
        return <Receipt className="size-4 text-[#10B981]" />;
      default:
        return <Bell className="size-4 text-zinc-500" />;
    }
  };

  const getIconBg = (type: string) => {
    switch (type) {
      case "kitchen":
        return "bg-[#FEF3C7]";
      case "service":
        return "bg-blue-50";
      case "promo":
        return "bg-pink-50";
      case "bill":
        return "bg-[#ECFDF5]";
      default:
        return "bg-zinc-100";
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAFAFA]">
      {/* Header Bar */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white px-4 pt-3 pb-3 shadow-2xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href={`/qr/${tableParam}/menu` as Route}
              className="flex size-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 transition-colors hover:bg-zinc-100 active:scale-95"
              aria-label="Kembali ke Menu"
            >
              <ArrowLeft className="size-4" />
            </Link>
            <div>
              <h1 className="text-[16px] font-semibold tracking-tight text-[#09090B]">
                Pusat Notifikasi
              </h1>
              <p className="text-[11px] text-zinc-500">Aktivitas & pembaruan Meja {tableParam}</p>
            </div>
          </div>

          <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#78350F]">
            Meja {tableParam}
          </span>
        </div>

        {/* Filter Chips */}
        <div className="mt-3 no-scrollbar flex items-center gap-1.5 overflow-x-auto">
          {filterOptions.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setSelectedFilter(opt)}
              className={`rounded-full px-3 py-1 text-[12px] transition-all active:scale-95 ${
                selectedFilter === opt
                  ? "bg-[#09090B] font-semibold text-white shadow-2xs"
                  : "border border-zinc-200/80 bg-zinc-50 font-medium text-zinc-600 hover:bg-white"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </header>

      {/* Notification Items List */}
      <main className="flex-1 space-y-2.5 px-4 py-3">
        {filteredNotifs.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-8 text-center">
            <CheckCheck className="mx-auto size-8 text-zinc-400" />
            <p className="mt-2 text-[13px] font-medium text-zinc-600">
              Belum ada notifikasi pada kategori ini
            </p>
          </div>
        ) : (
          filteredNotifs.map((notif) => (
            <div
              key={notif.id}
              className={`relative flex items-start gap-3 rounded-2xl border border-zinc-200/80 bg-white p-3.5 shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-colors ${
                notif.isUnread ? "bg-amber-50/20 ring-1 ring-[#F59E0B]/30" : ""
              }`}
            >
              <div
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${getIconBg(
                  notif.type,
                )}`}
              >
                {getIcon(notif.type)}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate text-[13.5px] font-semibold text-[#09090B]">
                    {notif.title}
                  </h3>
                  <span className="shrink-0 font-mono text-[11px] text-zinc-400">
                    {notif.timestamp}
                  </span>
                </div>
                <p className="mt-0.5 text-[12px] leading-snug text-zinc-600">{notif.message}</p>
              </div>

              {notif.isUnread && (
                <span className="absolute top-3.5 right-3 size-2 rounded-full bg-[#F59E0B]" />
              )}
            </div>
          ))
        )}
      </main>
    </div>
  );
}
