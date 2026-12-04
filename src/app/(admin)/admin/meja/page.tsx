import { Suspense } from "react";
import { AdminMejaView } from "@/features/admin/meja/components/admin-meja-view";

export const metadata = {
  title: "Manajemen Meja & QR Self-Order | JaMeja POS",
  description: "Kelola daftar meja, QR Code self-order, dan denah tata letak restoran JaMeja.",
};

interface AdminMejaPageProps {
  searchParams: Promise<{ tab?: string }>;
}

export default async function AdminMejaPage({ searchParams }: AdminMejaPageProps) {
  const { tab } = await searchParams;
  const initialTab = tab === "denah" ? "denah" : "daftar";

  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full items-center justify-center bg-[#EEF0F4] text-sm text-zinc-500">
          Memuat Manajemen Meja &amp; QR...
        </div>
      }
    >
      <AdminMejaView key={initialTab} initialTab={initialTab} />
    </Suspense>
  );
}
