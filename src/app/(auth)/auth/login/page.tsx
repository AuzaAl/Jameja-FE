import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";

import { AuthSplitLayout } from "@/features/auth/components/auth-split-layout";
import { LoginForm } from "@/features/auth/login-form";

export const metadata: Metadata = {
  title: "Masuk POS",
  description: "Masuk ke sistem JaMeja POS untuk seluruh staf operasional dan manajemen restoran.",
};

export default function LoginPage() {
  return (
    <AuthSplitLayout>
      {/* Logo */}
      <div className="mb-5 flex justify-center">
        <Image
          src="/images/auth/JamejaLogo.png"
          alt="JaMeja Logo"
          width={52}
          height={52}
          priority
          className="size-[52px]"
        />
      </div>

      {/* Title */}
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-[#09090B]">Masuk POS</h1>
        <p className="mt-1 text-[13px] font-normal text-[#71717A]">
          Pilih metode masuk untuk mengakses sistem operasional.
        </p>
      </div>

      {/* Form */}
      <Suspense
        fallback={
          <div className="flex h-64 w-full items-center justify-center text-xs text-muted-foreground">
            Memuat formulir...
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthSplitLayout>
  );
}
