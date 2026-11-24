"use client";

import { ConfirmActionDialog } from "@/components/shared/confirm-action-dialog";

interface ResetConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ResetConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
}: ResetConfirmationModalProps) {
  return (
    <ConfirmActionDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="Reset Pengaturan ke Default?"
      description="Perubahan pada halaman ini akan dikembalikan ke standar awal outlet."
      confirmLabel="Ya, Reset"
      cancelLabel="Batal"
      variant="destructive"
      onConfirm={() => {
        onConfirm();
        onClose();
      }}
    />
  );
}
