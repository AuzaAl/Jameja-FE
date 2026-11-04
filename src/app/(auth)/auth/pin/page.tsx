"use client";

import { useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Delete } from "lucide-react";
import { setSessionMarker } from "@/lib/auth-cookie";
import { detectRoleFromPin, resolvePostLoginRoute } from "@/features/auth/routing";
import { cn } from "cn";

/* ─────────────────────────── Segmented Tab ──────────────────── */

type TabType = "email" | "pin";

function SegmentedTab({ active, onChange }: { active: TabType; onChange: (v: TabType) => void }) {
  return (
    <div
      role="tablist"
      className="relative flex w-full rounded-lg border border-[#E4E4E7] bg-[#F4F4F5] p-[3px]"
    >
      <span
        aria-hidden
        className={cn(
          "absolute top-[3px] bottom-[3px] rounded-md bg-white shadow-sm transition-all duration-200",
          active === "email"
            ? "right-[calc(50%+1.5px)] left-[3px]"
            : "right-[3px] left-[calc(50%+1.5px)]",
        )}
      />
      <Link
        href="/auth/login"
        role="tab"
        aria-selected={active === "email"}
        className={cn(
          "relative z-10 flex-1 rounded-md py-1.5 text-center text-sm font-medium transition-colors",
          active === "email" ? "text-[#09090B]" : "text-[#71717A] hover:text-[#09090B]",
        )}
      >
        ID Staff / Email
      </Link>
      <button
        type="button"
        role="tab"
        aria-selected={active === "pin"}
        onClick={() => onChange("pin")}
        className={cn(
          "relative z-10 flex-1 rounded-md py-1.5 text-sm font-medium transition-colors",
          active === "pin" ? "text-[#09090B]" : "text-[#71717A] hover:text-[#09090B]",
        )}
      >
        PIN Cepat (Numpad)
      </button>
    </div>
  );
}

/* ─────────────────────────── PIN Dots Display ───────────────── */

const PIN_MAX = 6;

function PinDisplay({ value }: { value: string }) {
  return (
    <div className="flex h-10 w-full items-center justify-center gap-3 rounded-lg border border-[#E4E4E7] bg-white px-3">
      {Array.from({ length: PIN_MAX }).map((_, i) => (
        <span
          key={i}
          className={cn(
            "size-2.5 rounded-full transition-all duration-150",
            i < value.length ? "scale-110 bg-[#09090B]" : "bg-[#D4D4D8]",
          )}
        />
      ))}
    </div>
  );
}

/* ─────────────────────────── Numpad Key ────────────────────── */

function NumKey({
  children,
  onClick,
  className,
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex h-[68px] w-full items-center justify-center rounded-xl border border-[#E4E4E7] bg-white text-xl font-semibold text-[#09090B] transition-all select-none",
        "hover:bg-[#F4F4F5] active:scale-95 active:bg-[#E4E4E7]",
        "disabled:pointer-events-none disabled:opacity-40",
        className,
      )}
    >
      {children}
    </button>
  );
}

/* ─────────────────────────── PIN Page ──────────────────────── */

const NUMPAD_ROWS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
];

export default function PinPage() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleDigit = useCallback(
    (digit: string) => {
      if (pin.length >= PIN_MAX) return;
      setError("");
      setPin((prev) => prev + digit);
    },
    [pin],
  );

  const handleDelete = useCallback(() => {
    setError("");
    setPin((prev) => prev.slice(0, -1));
  }, []);

  const handleClear = useCallback(() => {
    setError("");
    setPin("");
  }, []);

  async function handleSubmit() {
    if (pin.length < 4) {
      setError("PIN minimal 4 digit.");
      return;
    }
    setIsSubmitting(true);
    try {
      const role = detectRoleFromPin(pin);
      setSessionMarker(role);
      const destination = resolvePostLoginRoute(role);
      router.push(destination);
    } catch {
      setError("PIN salah. Silakan coba lagi.");
      setPin("");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-dvh w-full bg-zinc-900 lg:grid-cols-[1.15fr_1fr]">
      {/* ── Sisi Kiri: Background Image ───────────────────────── */}
      <div className="relative hidden h-full w-full overflow-hidden bg-zinc-900 lg:block">
        <Image
          src="/images/auth/bg-login.png"
          alt="Suasana restoran JaMeja"
          fill
          priority
          className="object-cover"
          sizes="55vw"
        />
        {/* Overlay hitam */}
        <div className="absolute inset-0 bg-black/50" />
        {/* Overlay gradient bawah */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
      </div>

      {/* ── Sisi Kanan: PIN Card ───────────────────────────────── */}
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

        <div className="mx-auto flex w-full max-w-[388px] flex-1 flex-col justify-center gap-6">
          {/* Logo */}
          <div className="flex justify-center">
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
          <div className="text-center">
            <h1 className="text-2xl font-bold tracking-tight text-[#09090B]">Masuk POS</h1>
            <p className="mt-1 text-[13px] font-normal text-[#71717A]">
              Masukkan PIN untuk membuka sesi operasional.
            </p>
          </div>

          {/* Segmented Tab */}
          <SegmentedTab active="pin" onChange={() => {}} />

          {/* PIN Display */}
          <div className="flex flex-col gap-1.5">
            <PinDisplay value={pin} />
            {error && <p className="text-center text-xs font-medium text-red-500">{error}</p>}
          </div>

          {/* Numpad */}
          <div className="flex flex-col gap-2.5">
            {NUMPAD_ROWS.map((row, ri) => (
              <div key={ri} className="grid grid-cols-3 gap-2.5">
                {row.map((digit) => (
                  <NumKey key={digit} onClick={() => handleDigit(digit)}>
                    {digit}
                  </NumKey>
                ))}
              </div>
            ))}

            {/* Last row: C | 0 | ⌫ */}
            <div className="grid grid-cols-3 gap-2.5">
              <NumKey onClick={handleClear} className="text-[#71717A] hover:text-[#09090B]">
                C
              </NumKey>
              <NumKey onClick={() => handleDigit("0")}>0</NumKey>
              <NumKey onClick={handleDelete} className="text-[#71717A] hover:text-[#09090B]">
                <Delete className="size-5" />
              </NumKey>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting || pin.length < 4}
            className="h-10 w-full rounded-lg bg-[#09090B] text-sm font-semibold text-white transition-colors hover:bg-[#09090B]/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Memproses..." : "Masuk POS"}
          </button>

          {/* Switch link */}
          <p className="text-center text-sm">
            <Link href="/auth/login" className="text-[#09090B] underline-offset-2 hover:underline">
              Beralih ke ID &amp; Sandi
            </Link>
          </p>
        </div>

        {/* Footer */}
        <div className="mt-8 flex items-center justify-between text-xs text-[#71717A]">
          <span>Terkendala? Hubungi Supervisor</span>
          <span>Outlet Sudirman</span>
        </div>
      </div>
    </div>
  );
}
