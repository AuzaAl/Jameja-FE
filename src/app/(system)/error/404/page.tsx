import { PagePlaceholder } from "@/components/page-placeholder";

export default function Page() {
  return (
    <PagePlaceholder
      title="Halaman tidak ditemukan"
      route="/error/404"
      description="Scaffold page. Build the real UI from the design tasks (03.x)."
      device="Semua role"
      tags={[]}
    />
  );
}
