import { Suspense } from "react";
import { AdminReportsView } from "@/features/admin/laporan/components/admin-reports-view";

export default function AdminReportsPage() {
  return (
    <Suspense fallback={<div className="h-dvh w-full bg-[#EEF0F4]" />}>
      <AdminReportsView />
    </Suspense>
  );
}
