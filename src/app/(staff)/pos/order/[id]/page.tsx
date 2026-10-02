import { PagePlaceholder } from "@/components/page-placeholder";

export default function Page() {
  return (
    <PagePlaceholder
      title="Detail order (edit, void)"
      route="/pos/order/[id]"
      description="Scaffold page. Build the real UI from the design tasks (03.x)."
      device="Desktop"
      tags={[]}
    />
  );
}
