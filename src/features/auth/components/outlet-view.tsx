"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, MapPin } from "lucide-react";
import { motion } from "motion/react";

import { Button } from "@/components/ui/button";
import { setSessionMarker, getSessionRole } from "@/lib/auth-cookie";
import { resolvePostLoginRoute } from "@/features/auth/routing";
import { ROLE_LABEL, type Role } from "@/lib/constants";
import { cn } from "cn";

interface Outlet {
  id: string;
  name: string;
  address: string;
  meta: string;
  isAvailable: boolean;
}

const OUTLETS: Outlet[] = [
  {
    id: "sudirman",
    name: "Sudirman Central",
    address: "Jl. Jend. Sudirman Kav. 52-53, Jakarta Selatan",
    meta: "14 Meja · Shift Pagi",
    isAvailable: true,
  },
  {
    id: "senopati",
    name: "Senopati Garden Bistro",
    address: "Jl. Senopati No. 84, Jakarta Selatan",
    meta: "18 Meja · Shift Pagi",
    isAvailable: true,
  },
  {
    id: "dharmawangsa",
    name: "Dharmawangsa Lounge",
    address: "Jl. Dharmawangsa Raya No. 12, Jakarta Selatan",
    meta: "10 Meja · Standby",
    isAvailable: true,
  },
];

export function OutletView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedOutlet, setSelectedOutlet] = useState<string>("sudirman");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const roleParam = searchParams.get("role") as Role | null;
  const currentRole: Role = roleParam || getSessionRole() || "kasir";

  function handleSelect() {
    setIsSubmitting(true);
    setSessionMarker(currentRole);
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
    <>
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
            <motion.button
              key={outlet.id}
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={() => setSelectedOutlet(outlet.id)}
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
                    <span className="rounded-full bg-white/80 px-2 py-0.5 font-mono text-[10px] font-medium text-[#52525B] ring-1 ring-[#E4E4E7]">
                      {outlet.meta}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#71717A]">{outlet.address}</p>
                </div>
              </div>
              {isSelected && (
                <div className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-white">
                  <Check className="size-3 stroke-[2.5]" />
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Actions */}
      <div className="mt-6 flex flex-col gap-2.5">
        <Button
          type="button"
          onClick={handleSelect}
          disabled={isSubmitting || !selectedOutlet}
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
