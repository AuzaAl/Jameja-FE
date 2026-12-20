"use client";

import { useEffect, useState } from "react";
import { RotateCcw, UserPlus } from "lucide-react";
import { RightOverlayDrawer } from "@/components/shared/right-overlay-drawer";
import { clearFormDraft, readFormDraft, writeFormDraft } from "@/lib/form-draft";
import type { StaffItem, RoleType } from "../types";

const NEW_STAFF_DRAFT_KEY = "jameja_new_staff_draft_v1";

// Passwords and POS PINs are intentionally excluded from sessionStorage drafts.
interface NewStaffDraft {
  name: string;
  email: string;
  roleType: RoleType;
  roleTitle: string;
  isActive: boolean;
}

export interface TambahStaffSubmitMeta {
  password: string;
}

interface TambahStaffModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (newStaff: Omit<StaffItem, "id">, meta: TambahStaffSubmitMeta) => void | Promise<void>;
  staffCount: number;
  isSubmitting?: boolean;
}

export function TambahStaffModal({
  isOpen,
  onClose,
  onAdd,
  staffCount,
  isSubmitting = false,
}: TambahStaffModalProps) {
  const [draft] = useState<Partial<NewStaffDraft> | null>(() =>
    readFormDraft<NewStaffDraft>(NEW_STAFF_DRAFT_KEY),
  );
  const [name, setName] = useState(draft?.name ?? "");
  const [email, setEmail] = useState(draft?.email ?? "");
  const [password, setPassword] = useState("");
  const [roleType, setRoleType] = useState<RoleType>(draft?.roleType ?? "Kasir");
  const [roleTitle, setRoleTitle] = useState(draft?.roleTitle ?? "");
  const [pinCode, setPinCode] = useState("123456");
  const [isActive, setIsActive] = useState(draft?.isActive ?? true);

  useEffect(() => {
    writeFormDraft<NewStaffDraft>(NEW_STAFF_DRAFT_KEY, {
      name,
      email,
      roleType,
      roleTitle,
      isActive,
    });
  }, [name, email, roleType, roleTitle, isActive]);

  const hasUnsavedDraft =
    name.trim() !== "" ||
    email.trim() !== "" ||
    roleTitle.trim() !== "" ||
    roleType !== "Kasir" ||
    !isActive;

  const handleResetDraft = () => {
    clearFormDraft(NEW_STAFF_DRAFT_KEY);
    setName("");
    setEmail("");
    setPassword("");
    setRoleType("Kasir");
    setRoleTitle("");
    setPinCode("123456");
    setIsActive(true);
  };

  const roles: RoleType[] = ["Manager", "Kasir", "Waiter", "Kitchen", "Bar"];

  const handleGeneratePin = () => {
    const randomPin = Math.floor(100000 + Math.random() * 900000).toString();
    setPinCode(randomPin);
  };

  const pinSuffix = pinCode.slice(-2) || "56";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || password.length < 8) return;

    const initials = name
      .trim()
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();

    const formattedRoleTitle =
      roleTitle.trim() ||
      (roleType === "Kasir"
        ? `Kasir Counter #${staffCount + 1}`
        : roleType === "Manager"
          ? "Supervisor Outlet"
          : roleType === "Waiter"
            ? "Waiter Service"
            : roleType === "Kitchen"
              ? "Kitchen Staff"
              : "Barista");

    try {
      await onAdd(
        {
          name,
          email: email.trim() || `${name.toLowerCase().replace(/\s+/g, ".")}@jameja.id`,
          initials,
          roleType,
          roleTitle: formattedRoleTitle,
          pinCode,
          pinDisplay: `•••• ${pinSuffix}`,
          status: "Off-Duty",
          isActive,
        },
        { password },
      );

      clearFormDraft(NEW_STAFF_DRAFT_KEY);
      setName("");
      setEmail("");
      setPassword("");
      setRoleType("Kasir");
      setRoleTitle("");
      setIsActive(true);
      onClose();
    } catch {
      // Mutation handles error toast.
    }
  };

  return (
    <RightOverlayDrawer
      isOpen={isOpen}
      onClose={onClose}
      title="Tambah Staff Baru"
      subtitle="Daftarkan anggota tim dan tetapkan hak akses peran."
      icon={<UserPlus className="h-4 w-4" />}
      maxWidthClassName="max-w-[460px]"
    >
      {/* Body */}
      <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
        {/* Field: Nama Lengkap */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-medium text-[#18181B]">Nama Lengkap</label>
          <div className="flex h-[38px] items-center rounded-[10px] border border-[#D4D4D8] bg-[#F8F8FA] px-3 transition-all focus-within:border-[#71717A] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#09090B]/10">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Rian Pratama"
              className="w-full bg-transparent text-[13px] text-[#09090B] placeholder:text-[#71717A] focus:outline-none"
              required
            />
          </div>
        </div>

        {/* Field: Email Login */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-medium text-[#18181B]">Email Login</label>
          <div className="flex h-[38px] items-center rounded-[10px] border border-[#D4D4D8] bg-[#F8F8FA] px-3 transition-all focus-within:border-[#71717A] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#09090B]/10">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="rian@jameja.id"
              className="w-full bg-transparent text-[13px] text-[#09090B] placeholder:text-[#71717A] focus:outline-none"
            />
          </div>
        </div>

        {/* Field: Password Awal */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-medium text-[#18181B]">
            Password Awal (Min. 8 karakter)
          </label>
          <div className="flex h-[38px] items-center rounded-[10px] border border-[#D4D4D8] bg-[#F8F8FA] px-3 transition-all focus-within:border-[#71717A] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#09090B]/10">
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="w-full bg-transparent text-[13px] text-[#09090B] placeholder:text-[#71717A] focus:outline-none"
            />
          </div>
        </div>

        {/* Field: Peran / Role */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-medium text-[#18181B]">Peran / Role</label>
          <div className="flex items-center gap-1.5">
            {roles.map((r) => {
              const isSelected = roleType === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleType(r)}
                  className={`flex h-[27px] cursor-pointer items-center justify-center rounded-full px-3 text-[12px] font-medium transition-colors ${
                    isSelected
                      ? "border-specular-status bg-[#EFF6FF] text-[#2563EB] [--specular-color:#2563EB]"
                      : "bg-[#F4F4F5] text-[#52525B] hover:text-[#09090B]"
                  }`}
                >
                  {r === "Manager" ? "Supervisor" : r}
                </button>
              );
            })}
          </div>
        </div>

        {/* Field: PIN POS (6-Digit) */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-medium text-[#18181B]">PIN POS (6-Digit)</label>
          <div className="border-specular-neutral flex h-[43px] items-center justify-between rounded-[10px] bg-[#F8F8FA] px-3 transition-all">
            <span className="font-mono text-[13px] font-medium tracking-widest text-[#09090B]">
              •••• {pinSuffix}
            </span>
            <button
              type="button"
              onClick={handleGeneratePin}
              className="flex h-[24px] cursor-pointer items-center justify-center rounded-[6px] bg-[#EFF6FF] px-2.5 text-[12px] font-medium text-[#2563EB] transition-colors hover:bg-blue-100"
            >
              Generate PIN
            </button>
          </div>
        </div>

        {/* Status Toggle Row */}
        <div className="border-specular-neutral flex items-center justify-between rounded-[12px] bg-[#F8F8FA] p-3">
          <div className="flex flex-col">
            <span className="text-[13px] font-semibold text-[#09090B]">Status Akun Aktif</span>
            <span className="text-[11.5px] font-normal text-[#71717A]">
              Izinkan staff login pada terminal POS outlet aktif
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isActive}
            onClick={() => setIsActive(!isActive)}
            className={`relative inline-flex h-6 w-10 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors duration-200 ease-in-out focus:outline-none ${
              isActive ? "bg-[#2563EB]" : "bg-[#E4E4E7]"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition duration-200 ease-in-out ${
                isActive ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {/* Footer */}
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#E4E4E7] pt-4">
          <div>
            {hasUnsavedDraft && (
              <button
                type="button"
                onClick={handleResetDraft}
                disabled={isSubmitting}
                className="inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-[12px] font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Draft</span>
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="border-specular-neutral flex h-[36px] cursor-pointer items-center justify-center rounded-[10px] bg-white px-4 text-[13px] font-medium text-[#18181B] shadow-2xs transition-colors hover:bg-zinc-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="border-specular-primary flex h-[36px] cursor-pointer items-center justify-center rounded-[10px] px-4 text-[13px] font-medium text-white shadow-xs transition-opacity hover:opacity-95 disabled:opacity-60"
              style={{
                background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
              }}
            >
              {isSubmitting ? "Menyimpan..." : "Simpan Staff"}
            </button>
          </div>
        </div>
      </form>
    </RightOverlayDrawer>
  );
}
