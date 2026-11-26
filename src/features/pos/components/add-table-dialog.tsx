"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { FloorZone } from "../types";

interface AddTableDialogProps {
  isOpen: boolean;
  onClose: () => void;
  activeFloor: FloorZone;
  onAdd: (tableNumber: string, capacity: number, zone: FloorZone) => void;
}

export function AddTableDialog({ isOpen, onClose, activeFloor, onAdd }: AddTableDialogProps) {
  const [tableNumber, setTableNumber] = useState("");
  const [capacity, setCapacity] = useState(4);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!tableNumber.trim()) return;
    onAdd(tableNumber.trim().toUpperCase(), capacity, activeFloor);
    setTableNumber("");
    setCapacity(4);
    onClose();
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-[#09090B] dark:text-zinc-100">
              Tambah Meja Baru ({activeFloor})
            </DialogTitle>
            <DialogDescription className="text-xs text-[#71717A]">
              Daftarkan nomor meja dan kapasitas kursi ke dalam denah visual.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <label
                htmlFor="table-num"
                className="text-xs font-semibold text-[#09090B] dark:text-zinc-100"
              >
                Nomor / Kode Meja
              </label>
              <Input
                id="table-num"
                placeholder="Contoh: T-15 atau VIP-1"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                className="border-specular-neutral mt-1.5 h-10 rounded-[10px] text-sm"
                required
              />
            </div>

            <div>
              <label
                htmlFor="table-cap"
                className="text-xs font-semibold text-[#09090B] dark:text-zinc-100"
              >
                Kapasitas Kursi (Seats)
              </label>
              <Input
                id="table-cap"
                type="number"
                min={1}
                max={20}
                value={capacity}
                onChange={(e) => setCapacity(parseInt(e.target.value) || 2)}
                className="border-specular-neutral mt-1.5 h-10 rounded-[10px] text-sm tabular-nums"
                required
              />
            </div>
          </div>

          <DialogFooter className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={onClose} className="text-xs">
              Batal
            </Button>
            <Button
              type="submit"
              variant="obsidian"
              size="sm"
              className="border-specular-primary gap-1.5 rounded-[10px] px-3.5 text-xs font-semibold text-white"
            >
              <Plus className="size-3.5" /> Tambahkan Meja
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
