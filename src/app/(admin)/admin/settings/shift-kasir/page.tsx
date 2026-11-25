import type { Metadata } from "next";
import { ShiftKasirSettingsView } from "@/features/admin/settings/components/shift-kasir-settings-view";

export const metadata: Metadata = {
  title: "Aturan Shift & Kasir | JaMeja POS",
  description: "Konfigurasi modal kas awal, toleransi selisih kas, dan blind count tutup shift.",
};

export default function AdminShiftKasirSettingsPage() {
  return <ShiftKasirSettingsView />;
}
