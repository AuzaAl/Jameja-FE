"use client";

import * as React from "react";
import { Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface SearchInputProps extends Omit<
  React.ComponentProps<typeof Input>,
  "value" | "onChange"
> {
  variant?: "sidebar" | "toolbar";
  value?: string;
  onValueChange?: (value: string) => void;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  onClear?: () => void;
  shortcut?: string;
  clearable?: boolean;
  inputClassName?: string;
}

/**
 * Shared search input built on `@/components/ui/input` with `.border-specular-neutral`,
 * leading search icon, optional clear button, and optional keyboard shortcut hint.
 */
export function SearchInput({
  variant = "toolbar",
  value,
  onValueChange,
  onChange,
  onClear,
  shortcut,
  clearable = true,
  placeholder = "Cari...",
  className,
  inputClassName,
  disabled,
  ...props
}: SearchInputProps) {
  const hasValue = typeof value === "string" && value.length > 0;

  const handleChange: React.ChangeEventHandler<HTMLInputElement> = (event) => {
    onChange?.(event);
    onValueChange?.(event.target.value);
  };

  const handleClear = () => {
    onClear?.();
    onValueChange?.("");
  };

  return (
    <div className={cn("relative flex w-full items-center", className)}>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-2.5 z-10 size-4 text-muted-foreground"
      />
      <Input
        type="search"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        disabled={disabled}
        className={cn(
          "border-specular-neutral pl-8 [&::-webkit-search-cancel-button]:hidden",
          variant === "sidebar" ? "h-8 text-[13px]" : "h-9 text-sm",
          hasValue && clearable ? "pr-8" : shortcut ? "pr-12" : "pr-3",
          inputClassName,
        )}
        {...props}
      />
      {hasValue && clearable && !disabled ? (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Hapus pencarian"
          className="absolute right-2 z-10 flex size-5 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <X className="size-3.5" />
        </button>
      ) : shortcut ? (
        <kbd className="border-specular-neutral pointer-events-none absolute right-2 z-10 hidden items-center rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground sm:inline-flex">
          {shortcut}
        </kbd>
      ) : null}
    </div>
  );
}
