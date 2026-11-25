import { redirect } from "next/navigation";

/**
 * Alias route kept as a redirect to the canonical HTTP 410 Gone page (`/error/410`).
 */
export default function QrExpiredPage() {
  redirect("/error/410");
}
