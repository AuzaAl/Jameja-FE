import { redirect } from "next/navigation";

export default function AdminSettingsPrintRedirect() {
  redirect("/admin/settings#printer");
}
