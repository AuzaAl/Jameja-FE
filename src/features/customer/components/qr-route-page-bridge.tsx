"use client";

import { useEffect, type ComponentType } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Route } from "next";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle } from "lucide-react";

import { fetchQrSession } from "@/features/customer/api";
import { setStoredTableQrToken, useQrRoute } from "@/features/customer/qr-context";

export function QrBoundView({
  Component,
  extraProps,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Component: ComponentType<any>;
  extraProps?: Record<string, unknown>;
}) {
  const qrRoute = useQrRoute();

  if (qrRoute.isResolving) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#FAFAFA] px-6 text-center text-sm text-[#71717A]">
        Menghubungkan ke meja {qrRoute.tableCode}...
      </div>
    );
  }

  if (qrRoute.errorMessage && !qrRoute.token) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[#FAFAFA] px-6 text-center text-[#09090B]">
        <AlertCircle className="size-10 text-[#DC2626]" strokeWidth={1.6} />
        <h1 className="mt-4 text-[18px] font-semibold">QR Meja Tidak Valid</h1>
        <p className="mt-1.5 max-w-xs text-[13px] leading-relaxed text-[#71717A]">
          {qrRoute.errorMessage} Silakan pindai ulang QR Code yang tertera di meja Anda.
        </p>
      </div>
    );
  }

  return <Component tableId={qrRoute.token} {...extraProps} />;
}

/**
 * Legacy `/qr?token=...` or `/qr/{token}/{subpath}` redirector to canonical `/m/{outletSlug}/{tableCode}/{subpath}`.
 */
export function LegacyQrTokenRedirect({
  token,
  defaultSubpath = "welcome",
}: {
  token: string;
  defaultSubpath?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const resolveQuery = useQuery({
    queryKey: ["legacy-qr-redirect", token],
    queryFn: () => fetchQrSession(token),
    enabled: Boolean(token),
    retry: false,
  });

  useEffect(() => {
    const data = resolveQuery.data;
    if (!data?.table?.code) return;

    const outletSlug = data.outlet?.slug || data.table.outlet?.slug || "jameja-pusat";
    const tableCode = data.table.code;

    setStoredTableQrToken(outletSlug, tableCode, token);

    // Extract subpath after /qr/{meja}/
    const parts = pathname.split("/").filter(Boolean);
    let subpath = defaultSubpath;
    if (parts[0] === "qr" && parts.length >= 3) {
      subpath = parts.slice(2).join("/");
    }

    const qs = searchParams.toString();
    const suffix = qs ? `?${qs}` : "";
    const target = `/m/${encodeURIComponent(outletSlug)}/${encodeURIComponent(tableCode)}/${subpath}${suffix}`;
    router.replace(target as Route);
  }, [defaultSubpath, pathname, resolveQuery.data, router, searchParams, token]);

  if (!token || resolveQuery.isError) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[#FAFAFA] px-6 text-center text-[#09090B]">
        <AlertCircle className="size-10 text-[#71717A]" strokeWidth={1.6} />
        <h1 className="mt-4 text-[18px] font-semibold">Pindai QR Meja</h1>
        <p className="mt-1.5 max-w-xs text-[13px] leading-relaxed text-[#71717A]">
          Tautan QR meja tidak ditemukan atau sudah tidak berlaku. Silakan pindai ulang QR Code di
          meja Anda.
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#FAFAFA] px-6 text-center text-sm text-[#71717A]">
      Mengalihkan ke halaman meja...
    </div>
  );
}
