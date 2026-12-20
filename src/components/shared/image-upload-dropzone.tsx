"use client";

import { useId, useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";

export const DEFAULT_IMAGE_ACCEPT = "image/jpeg,image/png,image/webp";
export const DEFAULT_IMAGE_MAX_BYTES = 5 * 1024 * 1024;

export interface ImageUploadDropzoneProps {
  previewUrl: string | null;
  onFileSelect: (file: File) => void;
  onRemove: () => void;
  label?: string;
  helperText?: string;
  accept?: string;
  maxSizeBytes?: number;
  disabled?: boolean;
  className?: string;
}

export function validateImageFile(
  file: File,
  accept: string = DEFAULT_IMAGE_ACCEPT,
  maxSizeBytes: number = DEFAULT_IMAGE_MAX_BYTES,
): string | null {
  const allowedTypes = accept
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);

  if (allowedTypes.length > 0 && !allowedTypes.includes(file.type.toLowerCase())) {
    return "Format file tidak didukung. Gunakan JPG, PNG, atau WEBP.";
  }

  if (file.size > maxSizeBytes) {
    const maxMb = Math.round(maxSizeBytes / (1024 * 1024));
    return `Ukuran file melebihi batas maksimal ${maxMb} MB.`;
  }

  return null;
}

const STRIPED_BACKGROUND =
  "repeating-linear-gradient(-45deg, #F3F4F6, #F3F4F6 14px, #FFFFFF 14px, #FFFFFF 28px)";

/**
 * Reusable striped drag-and-drop image input matching JaMeja's soft minimal UI.
 * Displays a full-bleed preview when uploaded with an always-subtle top-right X button.
 */
export function ImageUploadDropzone({
  previewUrl,
  onFileSelect,
  onRemove,
  label = "Unggah gambar",
  helperText = "JPG, PNG, WEBP (maks. 5 MB)",
  accept = DEFAULT_IMAGE_ACCEPT,
  maxSizeBytes = DEFAULT_IMAGE_MAX_BYTES,
  disabled = false,
  className,
}: ImageUploadDropzoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleCandidate = (file: File | undefined | null) => {
    if (!file || disabled) return;
    const error = validateImageFile(file, accept, maxSizeBytes);
    if (error) {
      setErrorMessage(error);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    setErrorMessage(null);
    onFileSelect(file);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleRemove = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    setErrorMessage(null);
    if (inputRef.current) inputRef.current.value = "";
    onRemove();
  };

  return (
    <div className="space-y-1.5">
      <div
        onDragEnter={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsDragging(false);
          }
        }}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleCandidate(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          "group relative h-[168px] w-full overflow-hidden rounded-[12px] transition-all",
          isDragging ? "ring-2 ring-[#09090B]/20" : "ring-1 ring-black/[0.05]",
          disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
          className,
        )}
        style={!previewUrl ? { backgroundImage: STRIPED_BACKGROUND } : undefined}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          disabled={disabled}
          className="sr-only"
          onChange={(e) => handleCandidate(e.target.files?.[0])}
        />

        <label
          htmlFor={inputId}
          className={cn(
            "relative flex size-full flex-col items-center justify-center",
            disabled ? "cursor-not-allowed" : "cursor-pointer",
          )}
        >
          {previewUrl ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Pratinjau gambar yang diunggah"
                className="size-full object-cover"
              />
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 text-[12px] font-medium text-white opacity-0 transition-all group-hover:bg-black/25 group-hover:opacity-100">
                Klik untuk ganti gambar
              </span>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2 px-4 text-center">
              <Upload className="size-5 text-[#27272A]" strokeWidth={1.75} aria-hidden="true" />
              <span className="text-[13px] font-medium text-[#18181B]">{label}</span>
              <span className="text-[11.5px] text-[#9CA3AF]">{helperText}</span>
            </div>
          )}
        </label>

        {previewUrl && !disabled && (
          <button
            type="button"
            onClick={handleRemove}
            aria-label="Hapus gambar"
            className="absolute top-2.5 right-2.5 z-10 flex size-7 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white opacity-70 backdrop-blur-[2px] transition-all group-hover:opacity-100 hover:bg-black/80 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:outline-none"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {errorMessage && (
        <p role="alert" className="text-[11.5px] text-[#DC2626]">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
