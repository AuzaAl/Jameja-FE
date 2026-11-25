"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";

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

type TabType = "email" | "pin";

const DEMO_ROLES = [
  { label: "Kasir", id: "KSR-01" },
  { label: "Waiter", id: "WTR-01" },
  { label: "Supervisor", id: "SPV-01" },
  { label: "Dapur", id: "KTC-01" },
  { label: "Admin", id: "ADM-01" },
] as const;

/* ─────────────────────────── Email Form ─────────────────────── */

function EmailForm({ onSwitchToPin }: { onSwitchToPin: () => void }) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);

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
            "h-10 rounded-lg px-3 text-sm text-[#09090B] transition-all placeholder:text-[#71717A]",
            errors.identifier
              ? "border-[#F43F5E] bg-rose-50/30 focus-visible:border-[#F43F5E] focus-visible:ring-2 focus-visible:ring-rose-500/20"
              : "border border-[#D4D4D8] bg-[#F8F8FA] focus-visible:border-[#71717A] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#09090B]/10",
          )}
          {...register("identifier")}
        />
        {errors.identifier && <p className="text-xs text-red-500">{errors.identifier.message}</p>}

        {/* Quick test role helper */}
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[#71717A]">
          <span>Cepat pilih role:</span>
          {DEMO_ROLES.map((r) => {
            const isSelected = selectedRoleId === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setSelectedRoleId(r.id);
                  setValue("identifier", r.id, { shouldValidate: true });
                  setValue("password", "password123", { shouldValidate: true });
                  toast.info(`Kredensial demo ${r.label} (${r.id}) diisi`);
                }}
                className={cn(
                  "cursor-pointer rounded-md border px-2 py-0.5 font-mono text-[11px] transition-all active:scale-95",
                  isSelected
                    ? "border-[#2563EB] bg-[#EFF6FF] font-semibold text-[#1D4ED8]"
                    : "border-[#E4E4E7] bg-[#F4F4F5] text-[#52525B] hover:border-[#D4D4D8] hover:text-[#09090B]",
                )}
              >
                {r.label}
              </button>
            );
          })}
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
              "h-10 rounded-lg px-3 pr-10 text-sm text-[#09090B] transition-all placeholder:text-[#71717A]",
              errors.password
                ? "border-[#F43F5E] bg-rose-50/30 focus-visible:border-[#F43F5E] focus-visible:ring-2 focus-visible:ring-rose-500/20"
                : "border border-[#D4D4D8] bg-[#F8F8FA] focus-visible:border-[#71717A] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#09090B]/10",
            )}
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-[#71717A] transition-colors hover:bg-zinc-200/60 hover:text-[#09090B]"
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
        style={{
          background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
        }}
        className="border-specular-primary mt-2 h-10 w-full cursor-pointer rounded-[10px] text-sm font-semibold text-white shadow-xs transition-all hover:opacity-95 active:scale-[0.98] disabled:opacity-50"
      >
        {isSubmitting ? "Memproses..." : "Masuk POS"}
      </Button>

      {/* Switch to PIN */}
      <p className="text-center text-sm">
        <button
          type="button"
          onClick={onSwitchToPin}
          className="cursor-pointer text-xs font-medium text-[#52525B] underline-offset-2 transition-colors hover:text-[#09090B] hover:underline"
        >
          Beralih ke PIN Cepat (Numpad)
        </button>
      </p>
    </form>
  );
}

/* ─────────────────────────── PIN Numpad Form ────────────────── */

function PinForm({ onSwitchToEmail }: { onSwitchToEmail: () => void }) {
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
      <PinPad
        value={pin}
        onChange={(next) => {
          setError("");
          setPin(next);
        }}
        onSubmit={handleSubmit}
        error={error || undefined}
        disabled={isSubmitting}
        className="mx-auto max-w-none"
      />

      <Button
        type="button"
        onClick={handleSubmit}
        disabled={isSubmitting || pin.length < 4}
        style={{
          background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
        }}
        className="border-specular-primary h-10 w-full cursor-pointer rounded-[10px] text-sm font-semibold text-white shadow-xs transition-all hover:opacity-95 active:scale-[0.98] disabled:opacity-45"
      >
        {isSubmitting ? "Memproses..." : "Masuk POS"}
      </Button>

      <p className="text-center text-sm">
        <button
          type="button"
          onClick={onSwitchToEmail}
          className="cursor-pointer text-xs font-medium text-[#52525B] underline-offset-2 transition-colors hover:text-[#09090B] hover:underline"
        >
          Beralih ke ID Staff &amp; Kata Sandi
        </button>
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
      <AnimatePresence mode="wait">
        {tab === "email" ? (
          <motion.div
            key="email-tab"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <EmailForm onSwitchToPin={() => setTab("pin")} />
          </motion.div>
        ) : (
          <motion.div
            key="pin-tab"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <PinForm onSwitchToEmail={() => setTab("email")} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
