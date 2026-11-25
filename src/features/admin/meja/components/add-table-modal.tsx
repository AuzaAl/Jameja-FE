"use client";

import { useState } from "react";
import { Plus, Armchair } from "lucide-react";
import { SelectField } from "@/components/shared/form-field";
import { RightOverlayDrawer } from "@/components/shared/right-overlay-drawer";
import type { AdminTableItem } from "../types";

interface AddTableModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTable: (
    table: Omit<AdminTableItem, "id" | "todayScans" | "floorStatus" | "x" | "y">,
  ) => void;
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
    <RightOverlayDrawer
      isOpen={isOpen}
      onClose={onClose}
      title="Tambah Meja Baru"
      subtitle="Daftarkan meja baru beserta kode QR self-order"
      icon={<Armchair className="h-4 w-4" />}
      maxWidthClassName="max-w-[460px]"
    >
      {/* Form Body */}
      <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-[12px] font-medium text-[#09090B]">Nomor Meja</label>
            <input
              type="text"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setName(`Meja ${e.target.value}`);
              }}
              required
              className="h-[36px] w-full rounded-[8px] border border-[#D4D4D8] bg-[#F8F8FA] px-3 text-[13px] font-medium text-[#09090B] transition-all outline-none placeholder:text-[#71717A] focus:border-[#71717A] focus:bg-white focus:ring-2 focus:ring-[#09090B]/10"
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
              className="h-[36px] w-full rounded-[8px] border border-[#D4D4D8] bg-[#F8F8FA] px-3 text-[13px] font-medium text-[#09090B] transition-all outline-none placeholder:text-[#71717A] focus:border-[#71717A] focus:bg-white focus:ring-2 focus:ring-[#09090B]/10"
              placeholder="Meja T-15"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <SelectField
            label="Lantai / Area"
            value={areaGroup}
            onValueChange={(value) => {
              const val = value as "Lantai 1" | "Lantai 2" | "Terrace";
              setAreaGroup(val);
              if (val === "Terrace") setSubArea("Outdoor");
              else if (val === "Lantai 2") setSubArea("Indoor");
              else setSubArea("Main Hall");
            }}
            options={[
              { value: "Lantai 1", label: "Lantai 1" },
              { value: "Lantai 2", label: "Lantai 2" },
              { value: "Terrace", label: "Terrace" },
            ]}
            className="gap-1 [&_label]:text-[12px] [&_label]:text-[#09090B]"
            triggerClassName="h-[36px] rounded-[8px] border border-[#D4D4D8] bg-[#F8F8FA] px-2.5 text-[13px] font-medium text-[#09090B] transition-all focus-visible:border-[#71717A] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#09090B]/10"
          />
          <div>
            <label className="mb-1 block text-[12px] font-medium text-[#09090B]">
              Zona Sub-Area
            </label>
            <input
              type="text"
              value={subArea}
              onChange={(e) => setSubArea(e.target.value)}
              required
              className="h-[36px] w-full rounded-[8px] border border-[#D4D4D8] bg-[#F8F8FA] px-3 text-[13px] font-medium text-[#09090B] transition-all outline-none placeholder:text-[#71717A] focus:border-[#71717A] focus:bg-white focus:ring-2 focus:ring-[#09090B]/10"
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
                    ? "border-specular-status bg-[#EFF6FF] font-semibold text-[#2563EB] [--specular-color:#2563EB]"
                    : "bg-[#F4F4F5] text-[#52525B] hover:bg-zinc-200"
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
                  ? "border-specular-status bg-[#ECFDF5] font-semibold text-[#065F46] [--specular-color:#10B981]"
                  : "bg-[#F4F4F5] text-[#52525B] hover:bg-zinc-200"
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
                  ? "border-specular-neutral bg-[#F4F4F5] font-semibold text-[#09090B]"
                  : "bg-[#F4F4F5] text-[#52525B] hover:bg-zinc-200"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#71717A]" />
              Nonaktif Dulu
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-auto flex items-center justify-end gap-2 border-t border-[#E4E4E7] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="border-specular-neutral h-[36px] cursor-pointer rounded-[10px] bg-white px-4 text-[13px] font-medium text-[#18181B] transition-all hover:bg-zinc-50 active:scale-95"
          >
            Batal
          </button>
          <button
            type="submit"
            className="border-specular-primary flex h-[36px] cursor-pointer items-center gap-1.5 rounded-[10px] px-4 text-[13px] font-semibold text-white shadow-sm transition-all hover:opacity-95 active:scale-95"
            style={{
              background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
            }}
          >
            <Plus className="h-4 w-4" />
            <span>Simpan Meja</span>
          </button>
        </div>
      </form>
    </RightOverlayDrawer>
  );
}
