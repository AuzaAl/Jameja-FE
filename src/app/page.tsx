import Link from "next/link";
import type { Route } from "next";
import { ArrowRight, Clock, QrCode, UtensilsCrossed } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { env } from "@/config/env";

const entries: {
  href: Route;
  icon: typeof UtensilsCrossed;
  title: string;
  description: string;
  group: string;
}[] = [
  {
    href: "/pos",
    icon: UtensilsCrossed,
    title: "Kasir & Waiter",
    description: "Table view, input pesanan, pembayaran, riwayat transaksi.",
    group: "(staff)",
  },
  {
    href: "/kitchen",
    icon: Clock,
    title: "Kitchen / Bar",
    description: "Display dapur: order baru, diproses, siap diantar.",
    group: "(kds)",
  },
  {
    href: "/admin",
    icon: ArrowRight,
    title: "Admin",
    description: "Menu, meja & QR, user, pembayaran, laporan, pengaturan.",
    group: "(admin)",
  },
  {
    href: "/auth/login",
    icon: QrCode,
    title: "Login Staff",
    description: "Masuk untuk kasir, waiter, dapur, dan admin.",
    group: "(auth)",
  },
];

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-4xl flex-col justify-center gap-8 p-6">
      <header className="space-y-2">
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-lg font-extrabold text-primary-foreground">
            J
          </span>
          <span className="text-lg font-extrabold tracking-tight">{env.NEXT_PUBLIC_APP_NAME}</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          POS restoran dine-in &amp; QR table ordering
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          Satu meja = satu sesi = banyak pesanan = satu tagihan. Pilih device untuk mulai
          mengerjakan halaman yang sesuai.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {entries.map(({ href, icon: Icon, title, description, group }) => (
          <Card key={href} className="transition-shadow hover:shadow-md">
            <CardHeader>
              <div className="flex items-center justify-between">
                <Icon className="size-5 text-muted-foreground" />
                <span className="font-mono text-[11px] text-muted-foreground">{group}</span>
              </div>
              <CardTitle className="text-base">{title}</CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild size="sm" variant="outline" className="w-full">
                <Link href={href}>
                  Buka <ArrowRight className="size-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <p className="text-xs text-muted-foreground">
        Scaffold fase <span className="font-mono">02</span> — struktur route &amp; fondasi app.
        Halaman masih placeholder sampai desain (fase 03) selesai.
      </p>
    </main>
  );
}
