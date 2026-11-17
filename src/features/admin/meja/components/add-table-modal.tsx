"use client";

import { useState } from "react";
import { X, Plus, Armchair } from "lucide-react";
import type { AdminTableItem } from "../types";

interface AddTableModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTable: (table: Omit<AdminTableItem, "id" | "todayScans">) => void;
  nextTableNumber: number;
}

export function AddTableModal({
  isOpen,
  onClose,
  onAddTable,
  nextTableNumber,
}: AddTableModalProps) {
  const defaultCode = `T-${String(nextTableNumber).padStart(2, "0")}`;
  const [code, setCode] = useState(defaultCode);
  const [name, setName] = useState(`Meja ${defaultCode}`);
  const [areaGroup, setAreaGroup] = useState<"Lantai 1" | "Lantai 2" | "Terrace">("Lantai 1");
  const [subArea, setSubArea] = useState("Main Hall");
  const [capacity, setCapacity] = useState<number>(4);
  const [status, setStatus] = useState<"QR Aktif" | "Nonaktif">("QR Aktif");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalArea = `${areaGroup} · ${subArea}`;
    onAddTable({
      code: code.trim() || defaultCode,
      name: name.trim() || `Meja ${code}`,
      area: finalArea,
      areaGroup,
      capacity,
      status,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex animate-in items-center justify-center bg-black/40 p-4 backdrop-blur-xs duration-150 select-none fade-in">
      <div
        className="flex w-full max-w-[440px] animate-in flex-col gap-4 rounded-[16px] border border-[#EEF0F3] bg-white p-5 shadow-xl duration-150 zoom-in-95"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#F4F4F5] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-[34px] w-[34px] items-center justify-center rounded-[8px] border border-zinc-200/60 bg-[#F4F4F5] text-[#09090B]">
              <Armchair className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-[15px] leading-tight font-semibold text-[#09090B]">
                Tambah Meja Baru
              </h3>
              <p className="text-[12px] leading-tight text-[#71717A]">
                Daftarkan meja baru beserta kode QR self-order
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-[8px] text-[#71717A] transition-colors hover:bg-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#09090B]">
                Nomor Meja
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setName(`Meja ${e.target.value}`);
                }}
                required
                className="h-[36px] w-full rounded-[8px] border border-[#E4E4E7] bg-[#F8F8FA] px-3 text-[13px] font-medium text-[#09090B] outline-none focus:border-zinc-400 focus:bg-white"
                placeholder="T-15"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#09090B]">
                Nama Label Meja
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="h-[36px] w-full rounded-[8px] border border-[#E4E4E7] bg-[#F8F8FA] px-3 text-[13px] font-medium text-[#09090B] outline-none focus:border-zinc-400 focus:bg-white"
                placeholder="Meja T-15"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#09090B]">
                Lantai / Area
              </label>
              <select
                value={areaGroup}
                onChange={(e) => {
                  const val = e.target.value as "Lantai 1" | "Lantai 2" | "Terrace";
                  setAreaGroup(val);
                  if (val === "Terrace") setSubArea("Outdoor");
                  else if (val === "Lantai 2") setSubArea("Indoor");
                  else setSubArea("Main Hall");
                }}
                className="h-[36px] w-full rounded-[8px] border border-[#E4E4E7] bg-[#F8F8FA] px-2.5 text-[13px] font-medium text-[#09090B] outline-none focus:border-zinc-400 focus:bg-white"
              >
                <option value="Lantai 1">Lantai 1</option>
                <option value="Lantai 2">Lantai 2</option>
                <option value="Terrace">Terrace</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#09090B]">
                Zona Sub-Area
              </label>
              <input
                type="text"
                value={subArea}
                onChange={(e) => setSubArea(e.target.value)}
                required
                className="h-[36px] w-full rounded-[8px] border border-[#E4E4E7] bg-[#F8F8FA] px-3 text-[13px] font-medium text-[#09090B] outline-none focus:border-zinc-400 focus:bg-white"
                placeholder="Main Hall / Outdoor"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-[#09090B]">
              Kapasitas Kursi
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[2, 4, 6, 8].map((seats) => (
                <button
                  key={seats}
                  type="button"
                  onClick={() => setCapacity(seats)}
                  className={`h-[34px] rounded-[8px] text-[12px] font-medium transition-all ${
                    capacity === seats
                      ? "border border-blue-200 bg-[#EFF6FF] font-semibold text-[#2563EB]"
                      : "border border-transparent bg-[#F4F4F5] text-[#52525B] hover:bg-zinc-200"
                  }`}
                >
                  {seats} Kursi
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-[#09090B]">
              Status QR Awal
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setStatus("QR Aktif")}
                className={`flex h-[34px] items-center justify-center gap-1.5 rounded-[8px] text-[12px] font-medium transition-all ${
                  status === "QR Aktif"
                    ? "border border-emerald-200 bg-[#ECFDF5] font-semibold text-[#065F46]"
                    : "border border-transparent bg-[#F4F4F5] text-[#52525B] hover:bg-zinc-200"
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#065F46]" />
                QR Aktif Langsung
              </button>
              <button
                type="button"
                onClick={() => setStatus("Nonaktif")}
                className={`flex h-[34px] items-center justify-center gap-1.5 rounded-[8px] text-[12px] font-medium transition-all ${
                  status === "Nonaktif"
                    ? "border border-zinc-300 bg-[#F4F4F5] font-semibold text-[#09090B]"
                    : "border border-transparent bg-[#F4F4F5] text-[#52525B] hover:bg-zinc-200"
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#71717A]" />
                Nonaktif Dulu
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 border-t border-[#F4F4F5] pt-3">
            <button
              type="button"
              onClick={onClose}
              className="h-[36px] rounded-[8px] border border-[#E4E4E7] bg-white px-4 text-[13px] font-medium text-[#18181B] transition-all hover:bg-zinc-50 active:scale-95"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex h-[36px] items-center gap-1.5 rounded-[8px] bg-gradient-to-r from-[#18181B] to-[#09090B] px-4 text-[13px] font-semibold text-white shadow-sm transition-all hover:bg-black active:scale-95"
            >
              <Plus className="h-4 w-4" />
              <span>Simpan Meja</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
