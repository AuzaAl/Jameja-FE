import type { Metadata } from "next";
import { SupervisorDashboardView } from "@/features/supervisor/components/supervisor-dashboard-view";

export const metadata: Metadata = {
  title: "Supervisor · JaMeja",
  description:
    "Pantau meja aktif, antrean pesanan dapur & bar, panggilan waiter, shift kasir, dan otorisasi void/diskon.",
};

export default function SupervisorPage() {
  return <SupervisorDashboardView />;
}
