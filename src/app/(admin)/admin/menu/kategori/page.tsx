import { redirect } from "next/navigation";

export default function AdminMenuKategoriRedirect() {
  redirect("/admin/menu?filter=open");
}
