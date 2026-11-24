"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusFeedbackView } from "@/components/shared/status-feedback-view";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-dvh w-full items-center justify-center bg-[#F8F8FA] p-4 dark:bg-zinc-950">
      <StatusFeedbackView
        variant="error"
        title="Terjadi Gangguan di Panel Admin"
        description="Halaman gagal dimuat atau mengalami kendala sementara. Coba muat ulang atau kembali ke dashboard."
        className="w-full max-w-md"
        meta={
          error.digest ? (
            <p className="font-mono text-[11px] text-[#71717A] dark:text-zinc-400">
              Kode Referensi: {error.digest}
            </p>
          ) : undefined
        }
        actions={
          <>
            <Button type="button" variant="obsidian" onClick={reset}>
              <RotateCcw className="size-4" />
              Coba Lagi
            </Button>
            <Button variant="outline" asChild>
              <Link href="/admin">Ke Dashboard</Link>
            </Button>
          </>
        }
      />
    </div>
  );
}
