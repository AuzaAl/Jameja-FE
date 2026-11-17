import { Suspense } from "react";
import { AdminMejaView } from "@/features/admin/meja/components/admin-meja-view";

export const metadata = {
  title: "Manajemen Meja & QR Self-Order | JaMeja POS",
  description: "Kelola daftar meja, QR Code self-order, dan denah tata letak restoran JaMeja.",
};

export default function AdminMejaPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full items-center justify-center bg-[#EEF0F4] text-sm text-zinc-500">
          Memuat Manajemen Meja &amp; QR...
        </div>
      }
    >
      <AdminMejaView />
    </Suspense>
  );
}
