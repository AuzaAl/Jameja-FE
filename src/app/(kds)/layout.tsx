/**
 * (kds) — Kitchen / Bar Display System.
 *
 * Device: landscape wall display, read at a distance. Needs large type, high
 * contrast and audio alerts when a new order arrives.
 * Routes: /kitchen · /kitchen/preparing · /kitchen/ready
 */
export default function KdsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="dark flex min-h-dvh flex-col bg-neutral-950 text-neutral-50">{children}</div>
  );
}
