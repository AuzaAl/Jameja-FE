"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, MapPin } from "lucide-react";
import { motion } from "motion/react";

import { Button } from "@/components/ui/button";
import { authService } from "@/features/auth/api";
import { useSession } from "@/features/auth/hooks";
import { resolvePostLoginRoute } from "@/features/auth/routing";
import { shiftService } from "@/features/shifts/api";
import type { ApiErrorBody } from "@/lib/api-client";
import { getSessionRole, setSessionMarker } from "@/lib/auth-cookie";
import { syncSessionScope } from "@/lib/auth-session";
import { ROLE_LABEL, type Role } from "@/lib/constants";
import { queryKeys } from "@/lib/query-keys";
import { cn } from "cn";

const emptySubscribe = () => () => {};

export function OutletView() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, currentOutlet } = useSession();
  const cookieRole = useSyncExternalStore(
    emptySubscribe,
    () => getSessionRole(),
    () => null,
  );

  const outletsQuery = useQuery({
    queryKey: queryKeys.outlets.list(),
    queryFn: authService.outlets,
    staleTime: 0,
    refetchOnMount: "always",
  });

  const outlets = outletsQuery.data ?? [];
  const [selectedOutletId, setSelectedOutletId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const effectiveOutletId = selectedOutletId ?? currentOutlet?.id ?? outlets[0]?.id ?? null;

  const currentRole: Role = user?.role ?? cookieRole ?? "kasir";

  async function handleSelect() {
    if (!effectiveOutletId) return;
    setError(null);
    setIsSubmitting(true);
    try {
      await authService.selectOutlet(effectiveOutletId);
      if (user) {
        syncSessionScope(user.id, effectiveOutletId, queryClient);
        setSessionMarker(user.role);
      }
      await queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });

      if (currentRole === "kasir") {
        try {
          const activeShift = await shiftService.active();
          if (activeShift) {
            router.push("/pos" as Route);
            return;
          }
        } catch {
          // Proceed to buka-shift
        }
      }

      const destination = resolvePostLoginRoute(currentRole, true, false);
      router.push(destination);
    } catch (err) {
      const apiErr = err as ApiErrorBody;
      setError(apiErr.message || "Gagal memilih outlet.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function getButtonLabel() {
    if (isSubmitting) return "Memproses...";
    switch (currentRole) {
      case "kasir":
        return "Lanjut ke Buka Shift";
      case "waiter":
        return "Masuk ke Operasional Meja";
      case "supervisor":
        return "Masuk ke Dashboard Supervisor";
      case "kitchen":
        return "Masuk ke KDS Dapur";
      case "bar":
        return "Masuk ke BDS Bar";
      case "admin":
      case "owner":
        return "Masuk ke Dashboard Admin";
      default:
        return "Masuk ke Sistem";
    }
  }

  return (
    <>
      <div className="mb-5 flex justify-center">
        <Image
          src="/images/auth/JamejaLogo.png"
          alt="JaMeja Logo"
          width={52}
          height={52}
          priority
          className="size-[52px]"
        />
      </div>

      <div className="mb-6 text-center">
        <div className="inline-block rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-700">
          Role: {ROLE_LABEL[currentRole] || "Staf"}
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#09090B]">
          Pilih Outlet Aktif
        </h1>
        <p className="mt-1 text-[13px] font-normal text-[#71717A]">
          Tentukan lokasi cabang untuk sesi kerja Anda hari ini.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
        >
          {error}
        </div>
      )}

      <div className="flex flex-col gap-2.5">
        {outletsQuery.isLoading ? (
          <div className="space-y-2.5">
            <div className="h-16 animate-pulse rounded-xl bg-zinc-100" />
            <div className="h-16 animate-pulse rounded-xl bg-zinc-100" />
          </div>
        ) : outletsQuery.isError ? (
          <div className="flex flex-col items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-center text-xs text-rose-700">
            <span>Gagal memuat daftar outlet.</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void outletsQuery.refetch()}
              className="h-8 border-rose-200 bg-white text-xs text-rose-700 hover:bg-rose-50"
            >
              Muat Ulang Outlet
            </Button>
          </div>
        ) : outlets.length === 0 ? (
          <div className="flex flex-col items-center gap-2.5 rounded-xl border border-dashed border-zinc-300 p-5 text-center text-xs text-zinc-500">
            <span>Tidak ada outlet aktif yang tersedia untuk akun ini.</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void outletsQuery.refetch()}
              className="h-8 text-xs"
            >
              Muat Ulang Outlet
            </Button>
          </div>
        ) : (
          outlets.map((outlet) => {
            const isSelected = effectiveOutletId === outlet.id;
            return (
              <motion.button
                key={outlet.id}
                type="button"
                whileTap={{ scale: 0.985 }}
                onClick={() => setSelectedOutletId(outlet.id)}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between rounded-xl border p-3.5 text-left transition-all",
                  isSelected
                    ? "border-[#2563EB] bg-[#EFF6FF] shadow-xs"
                    : "border-[#D4D4D8] bg-white hover:border-[#A1A1AA] hover:bg-zinc-50/70",
                )}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors",
                      isSelected ? "bg-[#09090B] text-white" : "bg-zinc-100 text-zinc-500",
                    )}
                  >
                    <MapPin className="size-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-[#09090B]">{outlet.name}</p>
                      {outlet.code && (
                        <span className="rounded-full bg-white/80 px-2 py-0.5 font-mono text-[10px] font-medium text-[#52525B] ring-1 ring-[#E4E4E7]">
                          {outlet.code}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-[#71717A]">{outlet.address || outlet.slug}</p>
                  </div>
                </div>
                {isSelected && (
                  <div className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-white">
                    <Check className="size-3 stroke-[2.5]" />
                  </div>
                )}
              </motion.button>
            );
          })
        )}
      </div>

      <div className="mt-6 flex flex-col gap-2.5">
        <Button
          type="button"
          onClick={handleSelect}
          disabled={isSubmitting || !effectiveOutletId || outletsQuery.isLoading}
          style={{
            background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
          }}
          className="border-specular-primary h-10 w-full cursor-pointer rounded-[10px] text-sm font-semibold text-white shadow-xs transition-all hover:opacity-95 active:scale-[0.98]"
        >
          {getButtonLabel()}
        </Button>
        <p className="text-center text-sm">
          <Link
            href="/auth/logout"
            className="text-xs text-[#71717A] underline-offset-2 hover:text-[#09090B] hover:underline"
          >
            Ganti Akun / Keluar
          </Link>
        </p>
      </div>
    </>
  );
}
