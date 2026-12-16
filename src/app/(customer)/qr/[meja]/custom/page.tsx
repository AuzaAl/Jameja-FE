import { redirect } from "next/navigation";
import type { Route } from "next";

export default async function LegacyCustomRedirectPage({
  params,
}: {
  params: Promise<{ meja: string }>;
}) {
  const { meja } = await params;
  redirect(`/qr/${encodeURIComponent(meja)}/menu` as Route);
}
