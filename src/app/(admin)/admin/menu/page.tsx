import { Suspense } from "react";
import { AdminMenuView } from "@/features/admin/menu/components/admin-menu-view";

export default function AdminMenuPage() {
  return (
    <Suspense fallback={<div className="h-dvh w-full bg-[#EEF0F4]" />}>
      <AdminMenuView />
    </Suspense>
  );
}
