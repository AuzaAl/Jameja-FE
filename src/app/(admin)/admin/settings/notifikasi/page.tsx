import type { Metadata } from "next";
import { NotifikasiSettingsView } from "@/features/admin/settings/components/notifikasi-settings-view";

export const metadata: Metadata = {
  title: "Preferensi Notifikasi | JaMeja POS",
  description: "Kelola suara pesanan KDS, alert stok menipis, dan notifikasi supervisor.",
};

export default function AdminNotifikasiSettingsPage() {
  return <NotifikasiSettingsView />;
}
