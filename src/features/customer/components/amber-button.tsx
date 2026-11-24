import React from "react";
import { cn } from "@/lib/utils";

interface AmberButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "danger";
  size?: "md" | "lg" | "full";
  icon?: React.ReactNode;
  children: React.ReactNode;
}

export function AmberButton({
  variant = "primary",
  size = "full",
  icon,
  children,
  className,
  disabled,
  ...props
}: AmberButtonProps) {
  const baseStyles =
    "inline-flex items-center justify-center gap-2 select-none text-[15px] font-semibold tracking-tight transition-all duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";

  const sizeStyles = {
    md: "h-11 px-4 rounded-[12px]",
    lg: "h-12 px-5 rounded-[14px]",
    full: "w-full h-12 px-5 rounded-[14px]",
  }[size];

  const variantStyles = {
    primary:
      "bg-gradient-to-b from-[#F59E0B] to-[#F58B0B] text-white border-specular-status [--specular-color:#F59E0B] hover:brightness-105 active:brightness-95 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_2px_8px_rgba(245,158,11,0.25)]",
    secondary:
      "bg-[#09090B] text-white border-specular-primary hover:bg-[#18181B] active:bg-black shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]",
    outline:
      "border-specular-neutral bg-white text-[#09090B] hover:bg-[#F4F4F5] active:bg-[#E4E4E7]",
    danger:
      "bg-[#EF4444] text-white hover:bg-[#DC2626] active:bg-[#B91C1C] shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]",
  }[variant];

  return (
    <button
      disabled={disabled}
      className={cn(baseStyles, sizeStyles, variantStyles, className)}
      {...props}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </button>
  );
}
