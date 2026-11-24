"use client";

import { useEffect } from "react";
import Link from "next/link";
import * as Sentry from "@sentry/nextjs";

import { StatusFeedbackView } from "@/components/shared/status-feedback-view";
import { Button } from "@/components/ui/button";

export default function CustomerError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#FAFAFA] p-4">
      <StatusFeedbackView
        variant="error"
        title="Gagal memuat halaman"
        description="Terjadi kendala saat memuat pesanan Anda. Silakan coba lagi."
        meta={
          error.digest ? (
            <p className="font-mono text-xs text-muted-foreground tabular-nums">
              Kode: {error.digest}
            </p>
          ) : null
        }
        actions={
          <>
            <Button type="button" variant="obsidian" size="sm" onClick={reset}>
              Coba Lagi
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/">Ke Beranda</Link>
            </Button>
          </>
        }
        className="w-full max-w-md"
      />
    </div>
  );
}
