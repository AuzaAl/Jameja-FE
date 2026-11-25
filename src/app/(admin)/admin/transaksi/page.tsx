import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminTransaksiView } from "@/features/admin/transaksi/components/admin-transaksi-view";

export const metadata: Metadata = {
  title: "Transaksi & Sesi | Admin JaMeja",
  description: "Pantau riwayat transaksi, open bills, sesi meja, dan shift kasir outlet.",
};

export default function AdminTransaksiPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full items-center justify-center bg-[#EEF0F4]">
          <div className="text-[13px] font-medium text-[#71717A]">
            Memuat data transaksi &amp; sesi...
          </div>
        </div>
      }
    >
      <AdminTransaksiView />
    </Suspense>
  );
}
