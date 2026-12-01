import { redirect } from "next/navigation";
import type { Route } from "next";

interface QrRootPageProps {
  searchParams: Promise<{ token?: string; table?: string }>;
}

export default async function QrRootPage({ searchParams }: QrRootPageProps) {
  const { token, table } = await searchParams;
  const target = token?.trim() || table?.trim();

  if (target) {
    redirect(`/qr/${encodeURIComponent(target)}/welcome` as Route);
  }

  redirect("/qr/T-4/menu" as Route);
}
