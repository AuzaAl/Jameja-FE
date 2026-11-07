import { redirect } from "next/navigation";
import type { Route } from "next";

export default function QrRootPage() {
  redirect("/qr/T-4/menu" as Route);
}
