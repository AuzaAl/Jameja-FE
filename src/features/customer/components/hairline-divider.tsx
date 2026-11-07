import { cn } from "@/lib/utils";

interface HairlineDividerProps {
  className?: string;
  dashed?: boolean;
}

export function HairlineDivider({ className, dashed = false }: HairlineDividerProps) {
  return (
    <div
      className={cn(
        "h-px w-full",
        dashed
          ? "border-t border-dashed border-[#E4E4E7]"
          : "bg-gradient-to-r from-transparent via-[#E4E4E7] to-transparent",
        className,
      )}
    />
  );
}
