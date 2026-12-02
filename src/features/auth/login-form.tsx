"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { Route } from "next";
import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";

import { PinPad } from "@/components/shared/pin-pad";
import { SegmentedControl } from "@/components/shared/segmented-control";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authService } from "@/features/auth/api";
import { resolvePostLoginRoute, resolveSafeNextRoute } from "@/features/auth/routing";
import { shiftService } from "@/features/shifts/api";
import type { ApiErrorBody } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { cn } from "cn";

/* ─────────────────────────── Schemas ─────────────────────────── */

const emailSchema = z.object({
  email: z.string().trim().email({ message: "Masukkan alamat email yang valid." }),
  password: z.string().min(1, { message: "Kata sandi wajib diisi." }),
});

type EmailValues = z.infer<typeof emailSchema>;

type TabType = "email" | "pin";

const DEMO_ROLES = [
  { label: "Kasir", email: "kasir.pusat@jameja.test", pin: "1234" },
  { label: "Waiter", email: "waiter.pusat@jameja.test", pin: "1234" },
  { label: "Supervisor", email: "supervisor.pusat@jameja.test", pin: "123456" },
  { label: "Dapur", email: "kitchen.pusat@jameja.test", pin: "" },
  { label: "Bar", email: "bar.pusat@jameja.test", pin: "" },
  { label: "Admin", email: "admin@jameja.test", pin: "" },
] as const;

async function resolveNextDestination(
  role: Parameters<typeof resolvePostLoginRoute>[0],
  hasOutlet: boolean,
  mustChangePassword: boolean,
  nextParam: string | null,
): Promise<Route> {
  if (mustChangePassword) return "/auth/ganti-password" as Route;
  if (!hasOutlet) return `/auth/outlet` as Route;
  const safeNext = resolveSafeNextRoute(nextParam);
  if (safeNext) return safeNext;

  if (role === "kasir") {
    try {
      const activeShift = await shiftService.active();
      if (activeShift) return "/pos" as Route;
    } catch {
      // Fallback to buka-shift if active shift lookup fails.
    }
    return "/auth/buka-shift" as Route;
  }

  return resolvePostLoginRoute(role, true, false);
}

/* ─────────────────────────── Email Form ─────────────────────── */

function EmailForm({ onSwitchToPin }: { onSwitchToPin: () => void }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [showPassword, setShowPassword] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<EmailValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "", password: "" },
  });

  const { register, handleSubmit, formState, setValue } = form;
  const { errors, isSubmitting } = formState;

  async function onSubmit(values: EmailValues) {
    setServerError(null);
    try {
      const session = await authService.login({
        email: values.email,
        password: values.password,
        device_name: "jameja-web",
      });
      await queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });
      const destination = await resolveNextDestination(
        session.user.role,
        !session.requires_outlet_selection,
        session.must_change_password,
        searchParams.get("next"),
      );
      router.push(destination);
    } catch (err) {
      const apiErr = err as ApiErrorBody;
      setServerError(apiErr.message || "Email atau kata sandi salah.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
        >
          {serverError}
        </div>
      )}

      {/* Email Staff */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="login-identifier" className="text-sm font-medium text-[#09090B]">
            Email Staff
          </label>
          <span className="text-xs text-[#71717A]">Multi-Role POS</span>
        </div>
        <Input
          id="login-identifier"
          type="email"
          autoComplete="username"
          placeholder="nama@jameja.test"
          aria-invalid={!!errors.email}
          className={cn(
            "h-10 rounded-lg px-3 text-sm text-[#09090B] transition-all placeholder:text-[#71717A]",
            errors.email
              ? "border-[#F43F5E] bg-rose-50/30 focus-visible:border-[#F43F5E] focus-visible:ring-2 focus-visible:ring-rose-500/20"
              : "border border-[#D4D4D8] bg-[#F8F8FA] focus-visible:border-[#71717A] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#09090B]/10",
          )}
          {...register("email")}
        />
        {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}

        {/* Quick test role helper (dev seeded accounts) */}
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[#71717A]">
          <span>Akun demo:</span>
          {DEMO_ROLES.map((r) => {
            const isSelected = selectedEmail === r.email;
            return (
              <button
                key={r.email}
                type="button"
                onClick={() => {
                  setSelectedEmail(r.email);
                  setServerError(null);
                  setValue("email", r.email, { shouldValidate: true });
                  setValue("password", "password", { shouldValidate: true });
                  toast.info(`Kredensial demo ${r.label} diisi (${r.email})`);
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

const PIN_DEMO_USERS = DEMO_ROLES.filter((r) => r.pin.length > 0);

function PinForm({ onSwitchToEmail }: { onSwitchToEmail: () => void }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const [email, setEmail] = useState("kasir.pusat@jameja.test");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [lockSeconds, setLockSeconds] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (lockSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [lockSeconds]);

  async function handleSubmit() {
    if (!email.trim()) {
      setError("Masukkan email staff terlebih dahulu.");
      return;
    }
    if (pin.length < 4) {
      setError("PIN minimal 4 digit.");
      return;
    }
    if (lockSeconds > 0) return;

    setError("");
    setIsSubmitting(true);
    try {
      const session = await authService.loginWithPin({
        email: email.trim(),
        pin,
        device_name: "jameja-web-pin",
      });
      await queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });
      const destination = await resolveNextDestination(
        session.user.role,
        !session.requires_outlet_selection,
        session.must_change_password,
        searchParams.get("next"),
      );
      router.push(destination);
    } catch (err) {
      const apiErr = err as ApiErrorBody;
      if (apiErr.status === 423 && apiErr.retryAfter) {
        setLockSeconds(apiErr.retryAfter);
      }
      setError(apiErr.message || "Email atau PIN salah. Silakan coba lagi.");
      setPin("");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="pin-login-email" className="text-xs font-medium text-[#09090B]">
          Email Staff
        </label>
        <Input
          id="pin-login-email"
          type="email"
          value={email}
          onChange={(e) => {
            setError("");
            setEmail(e.target.value);
          }}
          placeholder="kasir.pusat@jameja.test"
          className="h-9 rounded-lg border border-[#D4D4D8] bg-[#F8F8FA] px-3 text-sm text-[#09090B]"
        />
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#71717A]">
          <span>Staff PIN:</span>
          {PIN_DEMO_USERS.map((u) => (
            <button
              key={u.email}
              type="button"
              onClick={() => {
                setEmail(u.email);
                setPin(u.pin);
                setError("");
              }}
              className={cn(
                "cursor-pointer rounded-md border px-2 py-0.5 font-mono text-[11px] transition-all",
                email === u.email
                  ? "border-[#2563EB] bg-[#EFF6FF] font-semibold text-[#1D4ED8]"
                  : "border-[#E4E4E7] bg-[#F4F4F5] text-[#52525B] hover:text-[#09090B]",
              )}
            >
              {u.label} ({u.pin})
            </button>
          ))}
        </div>
      </div>

      <PinPad
        value={pin}
        onChange={(next) => {
          setError("");
          setPin(next);
        }}
        onSubmit={handleSubmit}
        error={
          lockSeconds > 0
            ? `PIN terkunci sementara. Coba lagi dalam ${lockSeconds} detik.`
            : error || undefined
        }
        disabled={isSubmitting || lockSeconds > 0}
        className="mx-auto max-w-none"
      />

      <Button
        type="button"
        onClick={handleSubmit}
        disabled={isSubmitting || pin.length < 4 || lockSeconds > 0}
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
          { value: "email", label: "Email Staff" },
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
