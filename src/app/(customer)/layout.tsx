/**
 * (customer) — Route group for the QR ordering experience.
 *
 * Device: customer phone, portrait. Reached by scanning a table QR:
 *   /qr/{meja}/menu · /menu/{item} · /cart · /status · /bill · /bayar · /panggil
 *
 * Customers never log in. The table session is keyed by the QR token, so this
 * group is intentionally minimal — full-bleed, thumb-reachable, no chrome.
 */
export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-background">{children}</div>
  );
}
