"use client";

import { ThemeProvider } from "next-themes";
import { NetworkStatusBanner } from "@/components/shared/network-status-banner";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

import { QueryProvider } from "./query-provider";

/**
 * Root client providers.
 *
 * Order matters: Query must wrap anything that reads server data; Theme and
 * Tooltip are independent UI concerns.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
      <QueryProvider>
        <TooltipProvider delayDuration={200}>
          {children}
          <NetworkStatusBanner />
          <Toaster
            position="top-right"
            offset={{ top: 16, right: 16 }}
            visibleToasts={3}
            gap={8}
            closeButton
          />
        </TooltipProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}
