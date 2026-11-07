import { redirect } from "next/navigation";
import type { Route } from "next";

interface QrMejaPageProps {
  params: Promise<{ meja: string }>;
}

export default async function QrMejaRedirectPage({ params }: QrMejaPageProps) {
  const { meja } = await params;
  redirect(`/qr/${meja}/menu` as Route);
}
