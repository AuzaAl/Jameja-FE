import { AdminDashboardView } from "@/features/admin/components/admin-dashboard-view";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Dashboard · JaMeja",
  description: "JaMeja Restobar Master Admin Dashboard",
};

export default function AdminDashboardPage() {
  return <AdminDashboardView />;
}
