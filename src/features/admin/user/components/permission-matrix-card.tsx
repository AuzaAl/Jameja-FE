"use client";

import { Shield } from "lucide-react";
import type { PermissionRow, RoleType } from "../types";

interface PermissionMatrixCardProps {
  permissions: PermissionRow[];
  onTogglePermission: (permissionId: string, role: RoleType) => void;
}

export function PermissionMatrixCard({
  permissions,
  onTogglePermission,
}: PermissionMatrixCardProps) {
  const roleHeaders: Array<{ role: RoleType; label: string }> = [
    { role: "Manager", label: "MANAGER" },
    { role: "Kasir", label: "KASIR" },
    { role: "Waiter", label: "WAITER" },
    { role: "Kitchen", label: "KITCHEN" },
    { role: "Bar", label: "BAR" },
  ];

  return (
    <div
      className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[16px] bg-white shadow-2xs"
      style={{
        border: "1px solid transparent",
        backgroundImage:
          "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
        backgroundOrigin: "border-box",
        backgroundClip: "padding-box, border-box",
      }}
    >
      {/* Matrix Header */}
      <div className="flex flex-col justify-between gap-2 border-b border-[#E4E4E7] px-6 py-4 sm:flex-row sm:items-center">
        <div className="flex flex-col">
          <h2 className="text-[15px] font-semibold text-[#09090B]">Matriks Kewenangan per Peran</h2>
          <p className="text-[12.5px] font-normal text-[#71717A]">
            Atur hak akses operasional Table Session, kasir, Kitchen, dan Bar sesuai peran PRD.
          </p>
        </div>
        <div className="flex shrink-0 items-center">
          <span className="inline-flex items-center rounded-full bg-[#EFF6FF] px-3 py-1 text-[12px] font-medium text-[#2563EB]">
            5 Peran Aktif
          </span>
        </div>
      </div>

      {/* Matrix Table */}
      <div className="no-scrollbar flex-1 overflow-x-auto overflow-y-auto">
        <div className="min-w-[760px]">
          {/* Table Header Row */}
          <div className="flex h-[37px] items-center border-b border-[#E4E4E7] bg-[#FAFAFA] px-6">
            <div className="flex-1 text-[11px] font-semibold tracking-wider text-[#71717A] uppercase">
              KEWENANGAN / FITUR
            </div>
            {roleHeaders.map((rh) => (
              <div
                key={rh.role}
                className="w-24 text-center text-[11px] font-semibold tracking-wider text-[#71717A] uppercase"
              >
                {rh.label}
              </div>
            ))}
          </div>

          {/* Permission Rows */}
          <div className="divide-y divide-[#F4F4F5]">
            {permissions.map((perm) => (
              <div
                key={perm.id}
                className="flex items-center px-6 py-3.5 transition-colors hover:bg-zinc-50/50"
              >
                {/* Perm Info Column */}
                <div className="min-w-0 flex-1 pr-4">
                  <h4 className="truncate text-[13.5px] font-semibold text-[#09090B]">
                    {perm.title}
                  </h4>
                  <p className="truncate text-[12px] font-normal text-[#71717A]">
                    {perm.description}
                  </p>
                </div>

                {/* 5 Role Toggle Cells */}
                {roleHeaders.map((rh) => {
                  const roleKey = rh.role.toLowerCase() as
                    "manager" | "kasir" | "waiter" | "kitchen" | "bar";
                  const isChecked = perm[roleKey];

                  return (
                    <div key={rh.role} className="flex w-24 shrink-0 items-center justify-center">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isChecked}
                        onClick={() => onTogglePermission(perm.id, rh.role)}
                        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors duration-200 ease-in-out focus:outline-none ${
                          isChecked ? "bg-[#2563EB]" : "bg-[#E4E4E7]"
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition duration-200 ease-in-out ${
                            isChecked ? "translate-x-4" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Bottom Security Policy Strip */}
          <div className="p-4 pt-3">
            <div className="flex items-center gap-2.5 rounded-[12px] border border-[#BFDBFE]/60 bg-[#EFF6FF] px-4 py-2.5">
              <Shield className="h-4 w-4 shrink-0 stroke-[2] text-[#2563EB]" />
              <span className="text-[12px] font-medium text-[#1E40AF]">
                Pembatalan order (CANCELLED) dan close table manual wajib tercatat dengan ID staff,
                alasan, dan waktu.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
