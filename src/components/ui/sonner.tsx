"use client";

import Image from "next/image";
import { useTheme } from "next-themes";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import { Info, AlertTriangle, OctagonAlert, Loader2 } from "lucide-react";

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: (
          <span className="relative flex h-9 w-11 shrink-0 items-end justify-center">
            <Image
              src="/images/toast-cat-success.png"
              alt="Berhasil"
              width={56}
              height={56}
              className="pointer-events-none absolute -bottom-3 -left-1 h-[54px] w-[54px] max-w-none object-contain object-bottom drop-shadow-[0_2px_4px_rgba(9,9,11,0.08)]"
            />
          </span>
        ),
        info: (
          <span className="border-specular-status flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[#EFF6FF] text-[#1E40AF] [--specular-color:#2563EB]">
            <Info className="h-4 w-4" />
          </span>
        ),
        warning: (
          <span className="border-specular-status flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[#FEF3C7] text-[#92400E] [--specular-color:#F59E0B]">
            <AlertTriangle className="h-4 w-4" />
          </span>
        ),
        error: (
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] border border-[#F43F5E]/40 bg-[#FFE4E6] text-[#9F1239]">
            <OctagonAlert className="h-4 w-4" />
          </span>
        ),
        loading: (
          <span className="border-specular-neutral flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[#F4F4F5] text-[#52525B]">
            <Loader2 className="h-4 w-4 animate-spin" />
          </span>
        ),
      }}
      style={
        {
          "--normal-bg": "#FFFFFF",
          "--normal-text": "#09090B",
          "--normal-border": "#E4E4E7",
          "--border-radius": "12px",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast:
            "!overflow-hidden !rounded-[12px] !border !border-[#E4E4E7] !bg-white !px-3.5 !py-3 !gap-3 !font-sans !text-[#09090B] !shadow-[0_8px_20px_-4px_rgba(9,9,11,0.12)] select-none dark:!border-zinc-800 dark:!bg-[#18181B] dark:!text-zinc-100",
          title:
            "!text-[13px] !leading-[1.35] !font-medium !text-[#09090B] tabular-nums dark:!text-zinc-100",
          description:
            "!text-[12px] !leading-[1.4] !font-normal !text-[#71717A] tabular-nums dark:!text-zinc-400",
          icon: "!m-0 !h-auto !w-auto !shrink-0",
          closeButton:
            "!static !order-last !ml-auto !transform-none !h-6 !w-6 !shrink-0 !rounded-[6px] !border !border-[#E4E4E7] !bg-[#F4F4F5] !text-[#71717A] !transition-colors hover:!bg-[#E4E4E7] hover:!text-[#09090B] dark:!border-zinc-700 dark:!bg-zinc-800 dark:!text-zinc-400 dark:hover:!text-zinc-100",
          actionButton:
            "!rounded-[8px] !bg-[#09090B] !px-2.5 !text-[12px] !font-medium !text-white",
          cancelButton:
            "!rounded-[8px] !border !border-[#E4E4E7] !bg-white !px-2.5 !text-[12px] !font-medium !text-[#52525B]",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
