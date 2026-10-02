import Link from "next/link";
import { SearchX } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      <SearchX className="size-10 text-muted-foreground" />
      <h1 className="text-2xl font-bold">Halaman tidak ditemukan</h1>
      <p className="text-sm text-muted-foreground">
        Alamat yang Anda tuju tidak ada. Periksa kembali link atau QR yang dipindai.
      </p>
      <div className="flex gap-2">
        <Button asChild variant="outline">
          <Link href="/">Ke beranda</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/error/404">Lihat halaman 404</Link>
        </Button>
      </div>
    </div>
  );
}
