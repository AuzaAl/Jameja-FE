import type { ReactNode } from "react";
import { BdsProvider } from "@/features/bds/bds-context";

/**
 * (bds) — Bar Display System.
 *
 * Device: landscape bar station display. 4-column cards grid, FIFO.
 * Routes: /bar · /bar/preparing · /bar/ready
 */
export default function BdsLayout({ children }: { children: ReactNode }) {
  return (
    <BdsProvider>
      <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#FAFAFA] font-sans antialiased select-none dark:bg-zinc-950">
        {children}
      </div>
    </BdsProvider>
  );
}
