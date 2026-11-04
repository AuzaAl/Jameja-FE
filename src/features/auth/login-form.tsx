"use client";

import { useState, useCallback } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Eye, EyeOff, Delete } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { setSessionMarker } from "@/lib/auth-cookie";
import { detectRoleFromIdentifier, detectRoleFromPin, resolvePostLoginRoute } from "@/features/auth/routing";
import { cn } from "cn";

/* ─────────────────────────── Schemas ─────────────────────────── */

const emailSchema = z.object({
  identifier: z.string().min(1, { message: "ID Staff atau Email wajib diisi." }),
  password: z.string().min(1, { message: "Kata sandi wajib diisi." }),
});

type EmailValues = z.infer<typeof emailSchema>;

/* ─────────────────────────── Segmented Tab ──────────────────── */

type TabType = "email" | "pin";

function SegmentedTab({ active, onChange }: { active: TabType; onChange: (v: TabType) => void }) {
  return (
    <div
      role="tablist"
      className="relative flex w-full rounded-lg border border-[#E4E4E7] bg-[#F4F4F5] p-[3px]"
    >
      {/* sliding indicator */}
      <span
        aria-hidden
        className={cn(
          "absolute top-[3px] bottom-[3px] rounded-md bg-white shadow-sm transition-all duration-200",
          active === "email"
            ? "right-[calc(50%+1.5px)] left-[3px]"
            : "right-[3px] left-[calc(50%+1.5px)]",
        )}
      />
      <button
        type="button"
        role="tab"
        aria-selected={active === "email"}
        onClick={() => onChange("email")}
        className={cn(
          "relative z-10 flex-1 rounded-md py-1.5 text-sm font-medium transition-colors",
          active === "email" ? "text-[#09090B]" : "text-[#71717A] hover:text-[#09090B]",
        )}
      >
        ID Staff / Email
      </button>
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

/* ─────────────────────────── Email Form ─────────────────────── */

const DEMO_ROLES = [
  { label: "Kasir", id: "KSR-01" },
  { label: "Waiter", id: "WTR-01" },
  { label: "Supervisor", id: "SPV-01" },
  { label: "Dapur", id: "KTC-01" },
  { label: "Admin", id: "ADM-01" },
] as const;

function EmailForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<EmailValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: { identifier: "", password: "" },
  });

  const { register, handleSubmit, formState, setValue } = form;
  const { errors, isSubmitting } = formState;

  async function onSubmit(values: EmailValues) {
    const role = detectRoleFromIdentifier(values.identifier);
    setSessionMarker(role);
    const destination = resolvePostLoginRoute(role);
    router.push(destination);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      {/* ID Staff / Email */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="login-identifier" className="text-sm font-medium text-[#09090B]">
            ID Staff atau Email
          </label>
          <span className="text-xs text-[#71717A]">Multi-Role POS</span>
        </div>
        <Input
          id="login-identifier"
          type="text"
          autoComplete="username"
          placeholder="STF-01 atau nama@jameja.id"
          aria-invalid={!!errors.identifier}
          className={cn(
            "h-10 rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#09090B] placeholder:text-[#A1A1AA]",
            errors.identifier && "border-red-500 focus-visible:ring-red-500/30",
          )}
          {...register("identifier")}
        />
        {errors.identifier && <p className="text-xs text-red-500">{errors.identifier.message}</p>}

        {/* Quick test role helper */}
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[#71717A]">
          <span>Cepat pilih role:</span>
          {DEMO_ROLES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                setValue("identifier", r.id, { shouldValidate: true });
                setValue("password", "password123", { shouldValidate: true });
              }}
              className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[11px] text-zinc-700 transition hover:bg-zinc-100"
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Kata Sandi */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="login-password" className="text-sm font-medium text-[#09090B]">
            Kata Sandi
          </label>
          <Link
            href="/auth/lupa-password"
            className="text-xs text-[#09090B] underline-offset-2 hover:underline"
          >
            Lupa sandi?
          </Link>
        </div>
        <div className="relative">
          <Input
            id="login-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            aria-invalid={!!errors.password}
            className={cn(
              "h-10 rounded-lg border border-[#E4E4E7] bg-white px-3 pr-10 text-sm text-[#09090B]",
              errors.password && "border-red-500 focus-visible:ring-red-500/30",
            )}
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute top-1/2 right-3 -translate-y-1/2 text-[#71717A] hover:text-[#09090B]"
            aria-label={showPassword ? "Sembunyikan sandi" : "Tampilkan sandi"}
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
      </div>

      {/* Submit */}
      <Button
        type="submit"
        disabled={isSubmitting}
        className="mt-2 h-10 w-full rounded-lg bg-[#09090B] text-sm font-semibold text-white hover:bg-[#09090B]/90 disabled:opacity-50"
      >
        {isSubmitting ? "Memproses..." : "Masuk POS"}
      </Button>

      {/* Switch to PIN */}
      <p className="text-center text-sm">
        <Link href="/auth/pin" className="text-[#09090B] underline-offset-2 hover:underline">
          Beralih ke PIN Angka
        </Link>
      </p>
    </form>
  );
}

/* ─────────────────────────── PIN Numpad Form ────────────────── */

const PIN_MAX = 6;
const NUMPAD_ROWS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
] as const;

function NumKey({
  children,
  onClick,
  className,
}: {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex h-[68px] w-full items-center justify-center rounded-xl border border-[#E4E4E7] bg-white text-xl font-semibold text-[#09090B] transition-all select-none",
        "hover:bg-[#F4F4F5] active:scale-95 active:bg-[#E4E4E7]",
        className,
      )}
    >
      {children}
    </button>
  );
}

function PinDots({ value }: { value: string }) {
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

function PinForm() {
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
    <div className="flex flex-col gap-4">
      {/* PIN Dots */}
      <div className="flex flex-col gap-1.5">
        <PinDots value={pin} />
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
        {/* C | 0 | ⌫ */}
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

      {/* Submit */}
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
        <Link href="/auth/pin" className="text-[#09090B] underline-offset-2 hover:underline">
          Beralih ke ID &amp; Sandi
        </Link>
      </p>
    </div>
  );
}

/* ─────────────────────────── Main Export ─────────────────────── */

export function LoginForm({ defaultTab = "email" }: { defaultTab?: TabType }) {
  const [tab, setTab] = useState<TabType>(defaultTab);

  return (
    <div className="flex flex-col gap-5">
      <SegmentedTab active={tab} onChange={setTab} />
      {tab === "email" ? <EmailForm /> : <PinForm />}
    </div>
  );
}
