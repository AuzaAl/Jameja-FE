import { redirect } from "next/navigation";
import type { Route } from "next";

interface CanonicalTableIndexProps {
  params: Promise<{ outlet: string; table: string }>;
  searchParams: Promise<{ token?: string; t?: string }>;
}

export default async function CanonicalTableIndexPage({
  params,
  searchParams,
}: CanonicalTableIndexProps) {
  const { outlet, table } = await params;
  const { token, t } = await searchParams;
  const rawToken = token || t;
  const qs = rawToken ? `?token=${encodeURIComponent(rawToken)}` : "";
  redirect(`/m/${encodeURIComponent(outlet)}/${encodeURIComponent(table)}/welcome${qs}` as Route);
}
