"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusFeedbackView } from "@/components/shared/status-feedback-view";

interface StaffErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function StaffError({ error, reset }: StaffErrorProps) {
  useEffect(() => {
    console.error("[Staff Route Error]", error);
  }, [error]);

  return (
    <div className="flex min-h-dvh w-full items-center justify-center bg-[#F8F8FA] p-6 dark:bg-zinc-950">
      <StatusFeedbackView
        variant="error"
        title="Terjadi Gangguan pada Workspace Staff"
        description={
          error.message || "Halaman POS atau Waiter gagal dimuat. Silakan coba muat ulang sesi ini."
        }
        meta={error.digest ? `Kode Referensi: ${error.digest}` : undefined}
        actions={
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button type="button" variant="obsidian" size="sm" onClick={reset} className="gap-1.5">
              <RotateCcw className="size-3.5" />
              <span>Coba Lagi</span>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/pos">Kembali ke POS</Link>
            </Button>
          </div>
        }
      />
    </div>
  );
}
