"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { PinPad } from "@/components/shared/pin-pad";
import { SegmentedControl } from "@/components/shared/segmented-control";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { setSessionMarker } from "@/lib/auth-cookie";
import {
  detectRoleFromIdentifier,
  detectRoleFromPin,
  resolvePostLoginRoute,
} from "@/features/auth/routing";
import { cn } from "cn";

/* ─────────────────────────── Schemas ─────────────────────────── */

const emailSchema = z.object({
  identifier: z.string().min(1, { message: "ID Staff atau Email wajib diisi." }),
  password: z.string().min(1, { message: "Kata sandi wajib diisi." }),
});

type EmailValues = z.infer<typeof emailSchema>;

/* ─────────────────────────── Segmented Tab ──────────────────── */

type TabType = "email" | "pin";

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
            "h-10 rounded-lg bg-white px-3 text-sm text-[#09090B] placeholder:text-[#A1A1AA]",
            errors.identifier
              ? "border-urgent-solid focus-visible:ring-red-500/30"
              : "border-specular-neutral",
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
              className="border-specular-neutral rounded bg-zinc-50 px-1.5 py-0.5 font-mono text-[11px] text-zinc-700 transition hover:bg-zinc-100"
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
              "h-10 rounded-lg bg-white px-3 pr-10 text-sm text-[#09090B]",
              errors.password
                ? "border-urgent-solid focus-visible:ring-red-500/30"
                : "border-specular-neutral",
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
        className="border-specular-primary mt-2 h-10 w-full rounded-lg bg-[#09090B] text-sm font-semibold text-white hover:bg-[#09090B]/90 disabled:opacity-50"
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

function PinForm() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      {/* PIN Pad */}
      <PinPad
        value={pin}
        onChange={(next) => {
          setError("");
          setPin(next);
        }}
        error={error || undefined}
        disabled={isSubmitting}
        className="mx-auto max-w-none"
      />

      {/* Submit */}
      <Button
        type="button"
        onClick={handleSubmit}
        disabled={isSubmitting || pin.length < 4}
        className="border-specular-primary h-10 w-full rounded-lg bg-[#09090B] text-sm font-semibold text-white hover:bg-[#09090B]/90"
      >
        {isSubmitting ? "Memproses..." : "Masuk POS"}
      </Button>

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
      <SegmentedControl
        value={tab}
        onValueChange={(v) => setTab(v as TabType)}
        fullWidth
        options={[
          { value: "email", label: "ID Staff / Email" },
          { value: "pin", label: "PIN Cepat (Numpad)" },
        ]}
      />
      {tab === "email" ? <EmailForm /> : <PinForm />}
    </div>
  );
}
