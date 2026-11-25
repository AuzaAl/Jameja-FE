import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminReportsView } from "@/features/admin/laporan/components/admin-reports-view";

export const metadata: Metadata = {
  title: "Laporan & Analitik | JaMeja POS",
  description: "Ringkasan omset harian, margin HPP, menu terlaris, dan saluran pembayaran.",
};

export default function AdminReportsPage() {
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
          <Skeleton className="h-[460px] w-full rounded-2xl bg-white/80" />
        </div>
      }
    >
      <AdminReportsView />
    </Suspense>
  );
}
