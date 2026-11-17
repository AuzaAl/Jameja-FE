import { Suspense } from "react";
import { AdminSettingsView } from "@/features/admin/settings/components/admin-settings-view";

export const metadata = {
  title: "Pengaturan Sistem, Outlet & Hardware | JaMeja POS",
  description:
    "Kelola profil outlet, format struk, konfigurasi printer routing, dan kebijakan operasional kasir JaMeja.",
};

export default function AdminSettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full items-center justify-center bg-[#EEF0F4] text-sm text-zinc-500">
          Memuat Pengaturan Sistem...
        </div>
      }
    >
      <AdminSettingsView />
    </Suspense>
  );
}
