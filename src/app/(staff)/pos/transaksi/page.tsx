import { Suspense } from "react";
import type { Metadata } from "next";
import { PosTransaksiView } from "@/features/pos/components/pos-transaksi-view";

export const metadata: Metadata = {
  title: "Riwayat Transaksi & Open Bills | JaMeja POS",
  description: "Pantau daftar open bills, riwayat transaksi selesai, dan cetak ulang struk kasir.",
};

export default function PosTransaksiPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full items-center justify-center bg-white text-xs text-zinc-500">
          Memuat Riwayat Transaksi...
        </div>
      }
    >
      <PosTransaksiView />
    </Suspense>
  );
}
