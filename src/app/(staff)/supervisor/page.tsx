import { PagePlaceholder } from "@/components/page-placeholder";

export default function SupervisorPage() {
  return (
    <PagePlaceholder
      title="Dashboard Operasional Supervisor"
      route="/supervisor"
      description="Pantau meja aktif, antrean pesanan dapur, panggilan waiter, shift kasir, dan otorisasi pengecualian/void."
      device="Desktop, Tablet"
      tags={["Supervisor", "Operasional"]}
    />
  );
}
