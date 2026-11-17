"use client";

import { useState } from "react";
import { X } from "lucide-react";
import type { StaffItem, RoleType } from "../types";

interface KelolaStaffDrawerProps {
  staff: StaffItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedStaff: StaffItem) => void;
  onDeactivate: (staffId: string) => void;
}

interface KelolaStaffFormProps {
  staff: StaffItem;
  onClose: () => void;
  onSave: (updatedStaff: StaffItem) => void;
  onDeactivate: (staffId: string) => void;
}

function KelolaStaffForm({ staff, onClose, onSave, onDeactivate }: KelolaStaffFormProps) {
  const [name, setName] = useState(staff.name);
  const [email, setEmail] = useState(staff.email);
  const [roleType, setRoleType] = useState<RoleType>(staff.roleType);
  const [roleTitle, setRoleTitle] = useState(staff.roleTitle);
  const [pinCode, setPinCode] = useState(staff.pinCode);
  const [isActive, setIsActive] = useState(staff.isActive);

  const roles: RoleType[] = ["Manager", "Kasir", "Waiter", "Kitchen", "Bar"];

  const handleGeneratePin = () => {
    const randomPin = Math.floor(100000 + Math.random() * 900000).toString();
    setPinCode(randomPin);
  };

  const pinSuffix = pinCode.slice(-2) || "24";

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const initials = name
      .trim()
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();

    const updatedStaff: StaffItem = {
      ...staff,
      name,
      email,
      initials,
      roleType,
      roleTitle: roleTitle.trim() || `${roleType} Staff`,
      pinCode,
      pinDisplay: `•••• ${pinSuffix}`,
      isActive,
      status: isActive ? staff.status : "Off-Duty",
    };

    onSave(updatedStaff);
    onClose();
  };

  const handleDeactivate = () => {
    onDeactivate(staff.id);
    onClose();
  };

  return (
    <div
      className="flex w-full max-w-[440px] animate-in flex-col overflow-hidden rounded-[16px] bg-white shadow-[0_20px_40px_rgba(9,9,11,0.18)] duration-150 zoom-in-95"
      style={{
        border: "1px solid transparent",
        backgroundImage:
          "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
        backgroundOrigin: "border-box",
        backgroundClip: "padding-box, border-box",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#E4E4E7] px-5 pt-4 pb-3.5">
        <div className="flex flex-col">
          <h3 className="text-[15px] font-semibold text-[#09090B]">Kelola Akun Staff</h3>
          <p className="text-[12px] font-normal text-[#71717A]">
            Atur peran PRD, PIN POS, dan status aktif outlet.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#71717A] transition-colors hover:bg-zinc-100 hover:text-[#09090B]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Form Body */}
      <form onSubmit={handleFormSubmit} className="flex flex-col gap-4 p-5">
        {/* Field: Nama Lengkap */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-medium text-[#18181B]">Nama Lengkap</label>
          <div
            className="flex h-[38px] items-center rounded-[10px] bg-[#F8F8FA] px-3 transition-all"
            style={{
              border: "1px solid transparent",
              backgroundImage:
                "linear-gradient(#F8F8FA, #F8F8FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
            }}
          >
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Masukkan nama staff..."
              className="w-full bg-transparent text-[13px] text-[#09090B] focus:outline-none"
              required
            />
          </div>
        </div>

        {/* Field: Email Login */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-medium text-[#18181B]">Email Login</label>
          <div
            className="flex h-[38px] items-center rounded-[10px] bg-[#F8F8FA] px-3 transition-all"
            style={{
              border: "1px solid transparent",
              backgroundImage:
                "linear-gradient(#F8F8FA, #F8F8FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
            }}
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@jameja.id"
              className="w-full bg-transparent text-[13px] text-[#09090B] focus:outline-none"
              required
            />
          </div>
        </div>

        {/* Field: Peran / Role (PRD) */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-medium text-[#18181B]">Peran / Role (PRD)</label>
          <div className="flex items-center gap-1.5">
            {roles.map((r) => {
              const isSelected = roleType === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setRoleType(r);
                    if (
                      roleTitle.includes("Counter") ||
                      roleTitle.includes("Store") ||
                      !roleTitle
                    ) {
                      setRoleTitle(
                        r === "Kasir"
                          ? "Kasir Counter #1"
                          : r === "Manager"
                            ? "Store Manager"
                            : r === "Waiter"
                              ? "Lead Waiter"
                              : r === "Kitchen"
                                ? "Line Cook (Kitchen)"
                                : "Barista (Bar Station)",
                      );
                    }
                  }}
                  className={`flex h-[27px] cursor-pointer items-center justify-center rounded-full px-3 text-[12px] font-medium transition-colors ${
                    isSelected
                      ? "border border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB]"
                      : "border border-transparent bg-[#F4F4F5] text-[#52525B] hover:text-[#09090B]"
                  }`}
                >
                  {r}
                </button>
              );
            })}
          </div>
        </div>

        {/* Field: PIN POS (6-Digit) */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-medium text-[#18181B]">PIN POS (6-Digit)</label>
          <div
            className="flex h-[43px] items-center justify-between rounded-[10px] bg-[#F8F8FA] px-3 transition-all"
            style={{
              border: "1px solid transparent",
              backgroundImage:
                "linear-gradient(#F8F8FA, #F8F8FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
              backgroundOrigin: "border-box",
              backgroundClip: "padding-box, border-box",
            }}
          >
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

        {/* Field: Status Toggle Row */}
        <div
          className="flex items-center justify-between rounded-[12px] bg-[#F8F8FA] p-3"
          style={{
            border: "1px solid transparent",
            backgroundImage:
              "linear-gradient(#F8F8FA, #F8F8FA), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
            backgroundOrigin: "border-box",
            backgroundClip: "padding-box, border-box",
          }}
        >
          <div className="flex flex-col">
            <span className="text-[13px] font-semibold text-[#09090B]">Status Akun Aktif</span>
            <span className="text-[11.5px] font-normal text-[#71717A]">
              Izinkan login di POS Senopati #01
            </span>
          </div>

          {/* Toggle Switch */}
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

        {/* Modal Footer */}
        <div className="mt-1 flex items-center justify-between border-t border-[#E4E4E7] pt-3">
          {/* Nonaktifkan Red Button */}
          <button
            type="button"
            onClick={handleDeactivate}
            className="flex h-[32px] cursor-pointer items-center justify-center rounded-[8px] bg-[#EF4444] px-3.5 text-[12px] font-medium text-white shadow-2xs transition-colors hover:bg-red-600"
          >
            Nonaktifkan
          </button>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex h-[34px] cursor-pointer items-center justify-center rounded-[10px] bg-white px-4 text-[12px] font-medium text-[#18181B] shadow-2xs transition-colors hover:bg-zinc-50"
              style={{
                border: "1px solid transparent",
                backgroundImage:
                  "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
                backgroundOrigin: "border-box",
                backgroundClip: "padding-box, border-box",
              }}
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex h-[34px] cursor-pointer items-center justify-center rounded-[10px] px-4 text-[12px] font-medium text-white shadow-xs transition-opacity hover:opacity-95"
              style={{
                background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
              }}
            >
              Simpan Akun
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export function KelolaStaffDrawer({
  staff,
  isOpen,
  onClose,
  onSave,
  onDeactivate,
}: KelolaStaffDrawerProps) {
  if (!isOpen || !staff) return null;

  return (
    <div className="fixed inset-0 z-50 flex animate-in items-center justify-center bg-black/60 p-4 backdrop-blur-[4px] fade-in">
      <KelolaStaffForm
        key={staff.id}
        staff={staff}
        onClose={onClose}
        onSave={onSave}
        onDeactivate={onDeactivate}
      />
    </div>
  );
}
