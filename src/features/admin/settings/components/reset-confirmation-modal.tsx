"use client";

import { useEffect, useRef } from "react";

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
  const dialogRef = useRef<HTMLDivElement>(null);

  // Close on Escape
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex animate-in items-center justify-center bg-black/40 p-4 backdrop-blur-[2px] duration-200 fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="reset-modal-title"
        className="w-[428px] max-w-full animate-in rounded-[16px] bg-white p-5 shadow-[0_20px_40px_rgba(9,9,11,0.18)] duration-200 zoom-in-95"
        style={{
          border: "1px solid transparent",
          backgroundImage:
            "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(to bottom, #E4E4E7 0%, rgba(228, 228, 231, 0.1) 100%)",
          backgroundOrigin: "border-box",
          backgroundClip: "padding-box, border-box",
        }}
      >
        <h3
          id="reset-modal-title"
          className="text-[15px] font-semibold tracking-tight text-[#09090B]"
        >
          Reset Pengaturan ke Default?
        </h3>

        <p className="mt-1.5 text-[12.5px] leading-relaxed font-normal text-[#71717A]">
          Perubahan pada halaman ini akan dikembalikan ke standar awal outlet.
        </p>

        {/* Action Buttons */}
        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex h-[29px] cursor-pointer items-center rounded-[8px] bg-white px-3.5 text-[12.5px] font-medium text-[#18181B] transition-all hover:bg-zinc-50 active:scale-98"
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
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="flex h-[29px] cursor-pointer items-center rounded-[8px] px-3.5 text-[12.5px] font-semibold text-white shadow-sm transition-opacity hover:opacity-90 active:scale-98"
            style={{
              background: "linear-gradient(135deg, #525252 0%, #0A0A0A 100%)",
            }}
          >
            Ya, Reset
          </button>
        </div>
      </div>
    </div>
  );
}
