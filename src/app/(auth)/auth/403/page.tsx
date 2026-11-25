import { redirect } from "next/navigation";

/**
 * Legacy route kept as a permanent redirect to `/auth/otorisasi`.
 * General HTTP 403 errors live at `/error/403`.
 */
export default function LegacyAuthForbiddenRedirect() {
  redirect("/auth/otorisasi");
}
