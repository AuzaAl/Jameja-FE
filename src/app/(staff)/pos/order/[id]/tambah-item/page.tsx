import { PagePlaceholder } from "@/components/page-placeholder";

export default function Page() {
  return (
    <PagePlaceholder
      title="Tambah item ke session"
      route="/pos/order/[id]/tambah-item"
      description="Scaffold page. Build the real UI from the design tasks (03.x)."
      device="Desktop, Tablet"
      tags={[]}
    />
  );
}
