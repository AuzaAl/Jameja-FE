import { PagePlaceholder } from "@/components/page-placeholder";

export default function Page() {
  return (
    <PagePlaceholder
      title="Sesi QR sudah ditutup"
      route="/error/qr-expired"
      description="Scaffold page. Build the real UI from the design tasks (03.x)."
      device="HP"
      tags={["Celah"]}
    />
  );
}
