"use client";

import { useEffect } from "react";
import Link from "next/link";
import * as Sentry from "@sentry/nextjs";

import { StatusFeedbackView } from "@/components/shared/status-feedback-view";
import { Button } from "@/components/ui/button";

export default function AuthError({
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
    <div className="flex min-h-dvh items-center justify-center bg-[#F8F8FA] p-4">
      <StatusFeedbackView
        variant="error"
        title="Terjadi kesalahan autentikasi"
        description="Halaman gagal dimuat. Silakan coba lagi atau kembali ke login."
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
              <Link href="/auth/login">Ke Login</Link>
            </Button>
          </>
        }
        className="w-full max-w-md"
      />
    </div>
  );
}
