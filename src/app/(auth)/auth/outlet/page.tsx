"use client";

import { useState, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, MapPin } from "lucide-react";
import { setSessionMarker, getSessionRole } from "@/lib/auth-cookie";
import { resolvePostLoginRoute } from "@/features/auth/routing";
import { ROLE_LABEL, type Role } from "@/lib/constants";
import { cn } from "cn";

interface Outlet {
  id: string;
  name: string;
  address: string;
  isAvailable: boolean;
}

const OUTLETS: Outlet[] = [
  {
    id: "sudirman",
    name: "Sudirman Central",
    address: "Jl. Jend. Sudirman Kav. 52-53, Jakarta Selatan",
    isAvailable: true,
  },
  {
    id: "senopati",
    name: "Senopati Garden Bistro",
    address: "Jl. Senopati No. 84, Jakarta Selatan",
    isAvailable: true,
  },
  {
    id: "dharmawangsa",
    name: "Dharmawangsa Lounge",
    address: "Jl. Dharmawangsa Raya No. 12, Jakarta Selatan",
    isAvailable: true,
  },
];

function OutletSelector() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedOutlet, setSelectedOutlet] = useState<string>("sudirman");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const roleParam = searchParams.get("role") as Role | null;
  const currentRole: Role = roleParam || getSessionRole() || "kasir";

  function handleSelect() {
    setIsSubmitting(true);
    setSessionMarker(currentRole);
    // hasSelectedOutlet = true
    const destination = resolvePostLoginRoute(currentRole, true);
    router.push(destination);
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
      case "bar":
        return "Masuk ke KDS Dapur";
      case "admin":
      case "owner":
        return "Masuk ke Dashboard Admin";
      default:
        return "Masuk ke Sistem";
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-[388px] flex-1 flex-col justify-center">
      {/* Logo */}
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

      {/* Title */}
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

      {/* Outlet List */}
      <div className="flex flex-col gap-2.5">
        {OUTLETS.map((outlet) => {
          const isSelected = selectedOutlet === outlet.id;
          return (
            <button
              key={outlet.id}
              type="button"
              onClick={() => setSelectedOutlet(outlet.id)}
              className={cn(
                "flex w-full items-center justify-between rounded-xl border p-3.5 text-left transition-all",
                isSelected
                  ? "border-[#92BAEF] bg-[#F0F6FE] shadow-sm"
                  : "border-[#E4E4E7] bg-white hover:border-zinc-300 hover:bg-zinc-50/60",
              )}
            >
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg",
                    isSelected ? "bg-[#09090B] text-white" : "bg-zinc-100 text-zinc-500",
                  )}
                >
                  <MapPin className="size-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#09090B]">{outlet.name}</p>
                  <p className="mt-0.5 text-xs text-[#71717A]">{outlet.address}</p>
                </div>
              </div>
              {isSelected && (
                <div className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#09090B] text-white">
                  <Check className="size-3 stroke-[2.5]" />
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Actions */}
      <div className="mt-6 flex flex-col gap-2.5">
        <button
          type="button"
          onClick={handleSelect}
          disabled={isSubmitting || !selectedOutlet}
          className="h-10 w-full rounded-lg bg-[#09090B] text-sm font-semibold text-white transition-colors hover:bg-[#09090B]/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {getButtonLabel()}
        </button>
        <p className="text-center text-sm">
          <Link
            href="/auth/logout"
            className="text-xs text-[#71717A] underline-offset-2 hover:text-[#09090B] hover:underline"
          >
            Ganti Akun / Keluar
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function PilihOutletPage() {
  return (
    <div className="grid min-h-dvh w-full bg-zinc-900 lg:grid-cols-[1.15fr_1fr]">
      {/* ── Sisi Kiri: Background Image ───────────────────────────── */}
      <div className="relative hidden h-full w-full overflow-hidden bg-zinc-900 lg:block">
        <Image
          src="/images/auth/bg-login.png"
          alt="Suasana restoran JaMeja"
          fill
          priority
          className="object-cover"
          sizes="55vw"
        />
        <div className="absolute inset-0 bg-black/50" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
      </div>

      {/* ── Sisi Kanan: Form Card ──────────────────────────────────── */}
      <div className="relative z-10 flex min-h-dvh w-full flex-col justify-between bg-white px-8 py-10 shadow-2xl sm:px-12 sm:py-12 lg:rounded-l-[24px] lg:px-16">
        {/* Mobile placeholder */}
        <div className="relative mb-6 h-36 w-full overflow-hidden rounded-xl bg-zinc-900 lg:hidden">
          <Image
            src="/images/auth/bg-login.png"
            alt="Suasana restoran JaMeja"
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/50" />
        </div>

        <Suspense fallback={<div className="flex h-64 items-center justify-center text-xs text-muted-foreground">Memuat outlet...</div>}>
          <OutletSelector />
        </Suspense>

        {/* Footer */}
        <div className="mt-8 flex items-center justify-between text-xs text-[#71717A]">
          <span>Terkendala? Hubungi Supervisor</span>
          <span>JaMeja POS v1.0</span>
        </div>
      </div>
    </div>
  );
}
