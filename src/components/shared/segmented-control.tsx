"use client";

import * as React from "react";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export interface SegmentedOption {
  value: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  count?: number;
  disabled?: boolean;
}

export interface SegmentedControlProps {
  value: string;
  onValueChange: (value: string) => void;
  options: SegmentedOption[];
  size?: "sm" | "md";
  fullWidth?: boolean;
  className?: string;
}

/**
 * Shared segmented control built on `@/components/ui/tabs` with a `#F4F4F5` well
 * and `.border-specular-neutral` on the active tab.
 */
export function SegmentedControl({
  value,
  onValueChange,
  options,
  size = "md",
  fullWidth = false,
  className,
}: SegmentedControlProps) {
  return (
    <Tabs
      value={value}
      onValueChange={onValueChange}
      className={cn(fullWidth ? "w-full" : "w-fit", className)}
    >
      <TabsList
        className={cn(
          "rounded-lg bg-[#F4F4F5] p-1 dark:bg-muted",
          size === "sm" ? "h-8" : "h-9",
          fullWidth && "w-full",
        )}
      >
        {options.map((option) => (
          <TabsTrigger
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            className={cn(
              "gap-1.5 rounded-md px-2.5 text-xs font-semibold text-muted-foreground transition-all data-active:bg-white data-active:text-foreground data-active:shadow-2xs dark:data-active:bg-card dark:data-active:text-foreground",
              size === "sm" ? "h-6 text-[11px]" : "h-7 text-xs",
            )}
          >
            {option.icon}
            <span>{option.label}</span>
            {typeof option.count === "number" ? (
              <span className="py-0.2 rounded-full bg-muted px-1.5 font-mono text-[10px] font-semibold text-muted-foreground tabular-nums">
                {option.count}
              </span>
            ) : null}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
