"use client";

import { Error404DesktopView } from "./error-404-desktop-view";
import { Error404MobileQrView } from "./error-404-mobile-qr-view";

interface Error404ResponsiveViewProps {
  mode?: "auto" | "desktop" | "mobile";
}

export function Error404ResponsiveView({ mode = "auto" }: Error404ResponsiveViewProps) {
  if (mode === "desktop") {
    return <Error404DesktopView />;
  }

  if (mode === "mobile") {
    return <Error404MobileQrView />;
  }

  return (
    <>
      {/* Mobile QR View (Screens < 640px) */}
      <div className="block min-h-dvh w-full sm:hidden">
        <Error404MobileQrView />
      </div>

      {/* Desktop Admin/POS View (Screens >= 640px) */}
      <div className="hidden min-h-dvh w-full sm:flex">
        <Error404DesktopView />
      </div>
    </>
  );
}
