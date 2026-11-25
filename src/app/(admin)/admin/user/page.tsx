import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminUserView } from "@/features/admin/user/components/admin-user-view";

export const metadata: Metadata = {
  title: "User & Hak Akses | JaMeja POS",
  description: "Kelola akun staf, shift operasional, dan matriks hak akses pengguna JaMeja.",
};

export default function AdminUserPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full items-center justify-center bg-[#EEF0F4]">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-900" />
        </div>
      }
    >
      <AdminUserView />
    </Suspense>
  );
}
