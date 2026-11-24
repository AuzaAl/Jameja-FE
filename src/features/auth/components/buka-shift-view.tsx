"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock, User, Monitor } from "lucide-react";

import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { setSessionMarker } from "@/lib/auth-cookie";

const QUICK_DENOMS = [100000, 250000, 500000, 1000000];

export function BukaShiftView() {
  const router = useRouter();
  const [modalKas, setModalKas] = useState<number>(500000);
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleOpenShift(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setSessionMarker();
    setTimeout(() => {
      setIsSubmitting(false);
      router.push("/pos");
    }, 600);
  }

  return (
    <>
      {/* Logo */}
      <div className="mb-4 flex justify-center">
        <Image
          src="/images/auth/JamejaLogo.png"
          alt="JaMeja Logo"
          width={52}
          height={52}
          priority
          className="size-[52px]"
        />
      </div>

      {/* Title Group */}
      <div className="mb-5 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-[#09090B]">
          Buka Shift &amp; Modal Kasir
        </h1>
        <p className="mt-1 text-[13px] font-normal text-[#71717A]">
          Hitung dan masukkan modal fisik uang kembalian di laci kasir.
        </p>
      </div>

      {/* Meta Bar */}
      <div className="border-specular-neutral mb-4 grid grid-cols-3 gap-2 rounded-xl bg-[#F4F4F5]/70 p-3 text-center text-xs text-[#71717A]">
        <div className="flex flex-col items-center">
          <User className="mb-1 size-3.5 text-[#09090B]" />
          <span className="font-medium text-[#09090B]">Rian P.</span>
          <span className="text-[10px]">Kasir</span>
        </div>
        <div className="flex flex-col items-center border-x border-[#E4E4E7]">
          <Clock className="mb-1 size-3.5 text-[#09090B]" />
          <span className="font-medium text-[#09090B]">Shift 1</span>
          <span className="text-[10px]">Pagi</span>
        </div>
        <div className="flex flex-col items-center">
          <Monitor className="mb-1 size-3.5 text-[#09090B]" />
          <span className="font-medium text-[#09090B]">POS-01</span>
          <span className="text-[10px]">Terminal</span>
        </div>
      </div>

      <form onSubmit={handleOpenShift} className="flex flex-col gap-4">
        {/* Modal Kas Awal */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="modalKas" className="text-[13px] font-medium text-[#09090B]">
            Modal Awal Kas (Laci Kasir)
          </Label>
          <div className="relative">
            <span className="absolute top-1/2 left-3 -translate-y-1/2 text-sm font-semibold text-[#71717A]">
              Rp
            </span>
            <Input
              id="modalKas"
              type="text"
              value={modalKas.toLocaleString("id-ID")}
              onChange={(e) => {
                const num = parseInt(e.target.value.replace(/\D/g, "") || "0", 10);
                setModalKas(num);
              }}
              className="h-10 rounded-lg bg-white pr-3 pl-10 text-right text-base font-bold text-[#09090B] tabular-nums"
              required
            />
          </div>
        </div>

        {/* Quick Denom Buttons */}
        <div className="flex gap-1.5">
          {QUICK_DENOMS.map((amount) => (
            <button
              key={amount}
              type="button"
              onClick={() => setModalKas(amount)}
              className="border-specular-neutral flex-1 rounded-md bg-white py-1.5 text-center text-[11px] font-medium text-[#71717A] tabular-nums hover:text-[#09090B]"
            >
              {(amount / 1000).toLocaleString("id-ID")}k
            </button>
          ))}
        </div>

        {/* Catatan / Keterangan */}
        <FormField
          id="notes"
          label="Catatan Shift (Opsional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Misal: Uang pecahan 10rb terbatas"
          inputClassName="h-10 bg-white px-3 text-xs text-[#09090B] placeholder:text-[#A1A1AA]"
        />

        {/* Actions */}
        <div className="mt-2 flex flex-col gap-2.5">
          <Button
            type="submit"
            disabled={isSubmitting || modalKas <= 0}
            className="border-specular-primary h-10 w-full rounded-lg bg-[#09090B] text-sm font-semibold text-white hover:bg-[#09090B]/90"
          >
            {isSubmitting ? "Membuka Shift..." : "Buka Sesi Shift Kasir"}
          </Button>
          <p className="text-center text-sm">
            <Link
              href="/auth/logout"
              className="text-xs text-[#71717A] underline-offset-2 hover:text-[#09090B] hover:underline"
            >
              Keluar &amp; Ganti Akun
            </Link>
          </p>
        </div>
      </form>
    </>
  );
}
