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
            <DialogTitle className="text-base font-bold text-foreground">
              Tambah Meja Baru ({activeFloor})
            </DialogTitle>
            <DialogDescription className="text-xs">
              Daftarkan nomor meja dan kapasitas kursi ke dalam denah visual.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <label htmlFor="table-num" className="text-xs font-semibold text-foreground">
                Nomor / Kode Meja
              </label>
              <Input
                id="table-num"
                placeholder="Contoh: T-15 atau VIP-1"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                className="mt-1.5 h-9 text-xs"
                required
              />
            </div>

            <div>
              <label htmlFor="table-cap" className="text-xs font-semibold text-foreground">
                Kapasitas Kursi (Seats)
              </label>
              <Input
                id="table-cap"
                type="number"
                min={1}
                max={20}
                value={capacity}
                onChange={(e) => setCapacity(parseInt(e.target.value) || 2)}
                className="mt-1.5 h-9 text-xs"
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
              size="sm"
              className="gap-1.5 bg-[#075A14] text-xs font-semibold text-white hover:bg-[#075A14]/90"
            >
              <Plus className="size-3.5" /> Tambahkan Meja
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
