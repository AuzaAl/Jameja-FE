import type { ReactNode } from "react";
import { PosShell } from "@/features/pos/components/pos-shell";

/**
 * Persistent shell for /pos/* routes so PosSidebarNavigation stays mounted
 * and preserves open/minimized state across page transitions.
 */
export default function PosLayout({ children }: { children: ReactNode }) {
  return <PosShell>{children}</PosShell>;
}
