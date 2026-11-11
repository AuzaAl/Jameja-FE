import type { ReactNode } from "react";
import { KdsProvider } from "@/features/kds/kds-context";

/**
 * (kds) — Kitchen / Bar Display System.
 *
 * Device: landscape wall display, read at a distance. Fixed grid, horizontal scroll, FIFO.
 * Routes: /kitchen · /kitchen/preparing · /kitchen/ready
 */
export default function KdsLayout({ children }: { children: ReactNode }) {
  return (
    <KdsProvider>
      <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#FAFAFA] font-sans antialiased select-none dark:bg-zinc-950">
        {children}
      </div>
    </KdsProvider>
  );
}
