import { redirect } from "next/navigation";
import type { Route } from "next";

export default function NotificationsRootPage() {
  redirect("/qr/T-4/notifications" as Route);
}
