"use client";

import { useState, useId } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "cn";

export function GantiPasswordView() {
  const router = useRouter();
  const newPasswordId = useId();
  const confirmPasswordId = useId();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const hasMinLength = newPassword.length >= 8;
  const hasNumber = /\d/.test(newPassword);
  const hasMatch = newPassword.length > 0 && newPassword === confirmPassword;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!hasMinLength || !hasNumber) {
      setError("Kata sandi minimal 8 karakter dan mengandung angka.");
      return;
    }
    if (!hasMatch) {
      setError("Konfirmasi kata sandi tidak cocok.");
      return;
    }
    setError("");
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      router.push("/auth/login");
    }, 600);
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
        <h1 className="text-2xl font-bold tracking-tight text-[#09090B]">Pembaruan Kata Sandi</h1>
        <p className="mt-1 text-[13px] font-normal text-[#71717A]">
          Kata sandi sementara wajib diperbarui sebelum membuka transaksi.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && (
          <div
            role="alert"
            className="border-urgent-solid rounded-lg bg-red-50 p-2.5 text-center text-xs font-medium text-red-600"
          >
            {error}
          </div>
        )}

        {/* Password Baru */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={newPasswordId} className="text-[13px] font-medium text-[#09090B]">
            Kata Sandi Baru
          </Label>
          <div className="relative">
            <Input
              id={newPasswordId}
              type={showNew ? "text" : "password"}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimal 8 karakter & angka"
              className="h-10 rounded-lg bg-white px-3 pr-10 text-sm text-[#09090B] placeholder:text-[#A1A1AA]"
              required
            />
            <button
              type="button"
              onClick={() => setShowNew(!showNew)}
              aria-label={showNew ? "Sembunyikan sandi baru" : "Tampilkan sandi baru"}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-[#71717A] hover:text-[#09090B]"
            >
              {showNew ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        {/* Konfirmasi Password */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={confirmPasswordId} className="text-[13px] font-medium text-[#09090B]">
            Konfirmasi Kata Sandi Baru
          </Label>
          <div className="relative">
            <Input
              id={confirmPasswordId}
              type={showConfirm ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi kata sandi baru"
              className="h-10 rounded-lg bg-white px-3 pr-10 text-sm text-[#09090B] placeholder:text-[#A1A1AA]"
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              aria-label={
                showConfirm ? "Sembunyikan konfirmasi sandi" : "Tampilkan konfirmasi sandi"
              }
              className="absolute top-1/2 right-3 -translate-y-1/2 text-[#71717A] hover:text-[#09090B]"
            >
              {showConfirm ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        {/* Strength Row */}
        <div className="border-specular-neutral flex flex-col gap-1.5 rounded-lg bg-[#F4F4F5]/60 p-3 text-xs text-[#71717A]">
          <div className="flex items-center gap-1.5">
            <CheckCircle2
              className={cn("size-3.5", hasMinLength ? "text-emerald-600" : "text-zinc-400")}
            />
            <span>Minimal 8 karakter</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2
              className={cn("size-3.5", hasNumber ? "text-emerald-600" : "text-zinc-400")}
            />
            <span>Mengandung setidaknya 1 angka</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2
              className={cn("size-3.5", hasMatch ? "text-emerald-600" : "text-zinc-400")}
            />
            <span>Kata sandi cocok</span>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-2 flex flex-col gap-2.5">
          <Button
            type="submit"
            disabled={isSubmitting || !hasMinLength || !hasNumber || !hasMatch}
            className="border-specular-primary h-10 w-full rounded-lg bg-[#09090B] text-sm font-semibold text-white hover:bg-[#09090B]/90"
          >
            {isSubmitting ? "Menyimpan..." : "Simpan & Lanjutkan Masuk"}
          </Button>
          <p className="text-center text-sm">
            <Link
              href="/auth/login"
              className="text-xs text-[#71717A] underline-offset-2 hover:text-[#09090B] hover:underline"
            >
              Batal &amp; Kembali ke Masuk
            </Link>
          </p>
        </div>
      </form>
    </>
  );
}
