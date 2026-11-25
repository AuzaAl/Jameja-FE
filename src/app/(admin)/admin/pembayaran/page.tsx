import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminPembayaranView } from "@/features/admin/pembayaran/components/admin-pembayaran-view";

export const metadata: Metadata = {
  title: "Pembayaran & Pajak | JaMeja POS",
  description: "Atur metode pembayaran, tarif pajak/service charge, dan kredensial gateway.",
};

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
