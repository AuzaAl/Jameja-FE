"use client";

import { useEffect } from "react";
import Link from "next/link";
import * as Sentry from "@sentry/nextjs";
import { TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function GlobalError({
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
    <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      <TriangleAlert className="size-10 text-destructive" />
      <h1 className="text-2xl font-bold">Terjadi kesalahan</h1>
      <p className="text-sm text-muted-foreground">
        Sesuatu gagal dimuat. Coba lagi — kalau masih gagal, lapor ke tim.
      </p>
      {error.digest ? (
        <p className="font-mono text-xs text-muted-foreground">Kode: {error.digest}</p>
      ) : null}
      <div className="flex gap-2">
        <Button onClick={reset}>Coba lagi</Button>
        <Button asChild variant="outline">
          <Link href="/">Ke beranda</Link>
        </Button>
      </div>
    </div>
  );
}
