import { redirect } from "next/navigation";

/**
 * Legacy dashboard alias kept as a redirect to the canonical `/admin` route.
 */
export default function AdminDashboardRedirect() {
  redirect("/admin");
}
