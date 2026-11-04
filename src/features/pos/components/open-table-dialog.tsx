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
import type { FloorTable } from "../types";

interface OpenTableDialogProps {
  table: FloorTable | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (tableId: string, guestCount: number) => void;
}

export function OpenTableDialog({ table, isOpen, onClose, onConfirm }: OpenTableDialogProps) {
  const [guestCount, setGuestCount] = useState<number>(2);

  if (!table) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!table) return;
    onConfirm(table.id, guestCount);
  }

  const QUICK_GUESTS = [1, 2, 4, 6, 8];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">Buka Meja {table.number}</DialogTitle>
            <DialogDescription className="text-xs">
              Mulai sesi baru untuk area {table.zone.toUpperCase()} (Kapasitas: {table.capacity}{" "}
              Kursi).
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <label htmlFor="guest-input" className="text-xs font-semibold text-foreground">
                Jumlah Pelanggan (Tamu)
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <Input
                  id="guest-input"
                  type="number"
                  min={1}
                  max={table.capacity + 2}
                  value={guestCount}
                  onChange={(e) => setGuestCount(Math.max(1, parseInt(e.target.value) || 1))}
                  className="h-10 text-sm font-semibold"
                />
                <span className="text-xs text-muted-foreground">orang</span>
              </div>
            </div>

            {/* Quick Guest Selector */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-muted-foreground">Pilih cepat:</span>
              {QUICK_GUESTS.map((count) => (
                <Button
                  key={count}
                  type="button"
                  size="sm"
                  variant={guestCount === count ? "default" : "outline"}
                  onClick={() => setGuestCount(count)}
                  className="h-7 px-2.5 text-xs font-medium"
                >
                  {count} Tamu
                </Button>
              ))}
            </div>
          </div>

          <DialogFooter className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={onClose} className="text-xs">
              Batal
            </Button>
            <Button
              type="submit"
              size="sm"
              className="gap-1.5 bg-[#09090B] text-xs font-semibold text-white hover:bg-[#09090B]/90"
            >
              <Plus className="size-3.5" /> Buka Sesi Meja
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
