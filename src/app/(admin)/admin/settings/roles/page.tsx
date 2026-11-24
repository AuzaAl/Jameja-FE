import { Suspense } from "react";
import type { Metadata } from "next";
import { RoleMatrixView } from "@/features/roles/components/role-matrix-view";

export const metadata: Metadata = {
  title: "Matriks Hak Akses (Role & Permissions) | JaMeja POS",
  description:
    "Atur hak akses operasional, transaksi kasir, dapur, dan laporan untuk setiap role staff JaMeja.",
};

export default function RolesSettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full items-center justify-center bg-muted/20 text-sm text-muted-foreground">
          Memuat Matriks Hak Akses...
        </div>
      }
    >
      <RoleMatrixView />
    </Suspense>
  );
}
