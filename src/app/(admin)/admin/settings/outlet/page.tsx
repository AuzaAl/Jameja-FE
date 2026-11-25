import type { Metadata } from "next";
import { OutletSettingsView } from "@/features/admin/settings/components/outlet-settings-view";

export const metadata: Metadata = {
  title: "Manajemen Outlet | JaMeja POS",
  description: "Kelola cabang outlet, status operasional, dan jam buka restoran JaMeja.",
};

export default function AdminOutletSettingsPage() {
  return <OutletSettingsView />;
}
