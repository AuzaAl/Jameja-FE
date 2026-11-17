import { Suspense } from "react";
import { AdminPembayaranView } from "@/features/admin/pembayaran/components/admin-pembayaran-view";

export default function AdminPembayaranPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full items-center justify-center bg-[#EEF0F4]">
          <div className="text-[13px] font-medium text-[#71717A]">
            Memuat pengaturan pembayaran...
          </div>
        </div>
      }
    >
      <AdminPembayaranView />
    </Suspense>
  );
}
