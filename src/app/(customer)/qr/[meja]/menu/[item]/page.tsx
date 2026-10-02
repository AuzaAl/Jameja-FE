import { PagePlaceholder } from "@/components/page-placeholder";

export default function Page() {
  return (
    <PagePlaceholder
      title="Detail menu (qty, modifier)"
      route="/qr/[meja]/menu/[item]"
      description="Scaffold page. Build the real UI from the design tasks (03.x)."
      device="HP"
      tags={[]}
    />
  );
}
