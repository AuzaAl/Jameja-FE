import type { ReactNode } from "react";
import Image from "next/image";

export interface AuthSplitLayoutProps {
  children: ReactNode;
  footerLeft?: string;
  footerRight?: string;
}

/**
 * Shared 2-column split layout for staff auth pages.
 */
export function AuthSplitLayout({
  children,
  footerLeft = "Terkendala? Hubungi Supervisor",
  footerRight = "Outlet Sudirman",
}: AuthSplitLayoutProps) {
  return (
    <div className="grid min-h-dvh w-full bg-zinc-900 lg:grid-cols-[1.15fr_1fr]">
      {/* ── Sisi Kiri: Background Image ───────────────────────────── */}
      <div className="relative hidden h-full w-full overflow-hidden bg-zinc-900 lg:block">
        <Image
          src="/images/auth/bg-login.png"
          alt="Suasana restoran JaMeja"
          fill
          priority
          className="object-cover"
          sizes="55vw"
        />
        <div className="absolute inset-0 bg-black/50" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
      </div>

      {/* ── Sisi Kanan: Form Card ──────────────────────────────────── */}
      <div className="relative z-10 flex min-h-dvh w-full flex-col justify-between bg-white px-8 py-10 shadow-2xl sm:px-12 sm:py-12 lg:rounded-l-[24px] lg:px-16">
        {/* Mobile placeholder */}
        <div className="relative mb-6 h-36 w-full overflow-hidden rounded-xl bg-zinc-900 lg:hidden">
          <Image
            src="/images/auth/bg-login.png"
            alt="Suasana restoran JaMeja"
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/50" />
        </div>

        <div className="mx-auto flex w-full max-w-[388px] flex-1 flex-col justify-center">
          {children}
        </div>

        {/* Footer */}
        <div className="mt-8 flex items-center justify-between text-xs text-[#71717A]">
          <span>{footerLeft}</span>
          <span>{footerRight}</span>
        </div>
      </div>
    </div>
  );
}
