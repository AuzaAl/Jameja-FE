import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminMenuView } from "@/features/admin/menu/components/admin-menu-view";

export const metadata: Metadata = {
  title: "Menu & Katalog | JaMeja POS",
  description: "Kelola daftar menu, kategori, harga, margin HPP, dan ketersediaan stok outlet.",
};

export default function AdminMenuPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full flex-col gap-4 bg-[#EEF0F4] p-5">
          <Skeleton className="h-12 w-full rounded-xl bg-white/80" />
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-24 rounded-2xl bg-white/80" />
            <Skeleton className="h-24 rounded-2xl bg-white/80" />
            <Skeleton className="h-24 rounded-2xl bg-white/80" />
            <Skeleton className="h-24 rounded-2xl bg-white/80" />
          </div>
          <Skeleton className="h-[420px] w-full rounded-2xl bg-white/80" />
        </div>
      }
    >
      <AdminMenuView />
    </Suspense>
  );
}
