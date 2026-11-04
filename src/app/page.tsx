import Link from "next/link";
import type { Route } from "next";
import {
  ArrowRight,
  Clock,
  QrCode,
  UtensilsCrossed,
  KeyRound,
  Building2,
  HelpCircle,
  Key,
  Lock,
  ShieldAlert,
  Wallet,
  ReceiptText,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { env } from "@/config/env";

const mainEntries: {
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
    href: "/supervisor",
    icon: ShieldAlert,
    title: "Supervisor",
    description: "Dashboard operasional, pantau meja, antrean, dan otorisasi.",
    group: "(staff)",
  },
  {
    href: "/auth/login",
    icon: QrCode,
    title: "Login Staff",
    description: "Masuk untuk kasir, waiter, dapur, supervisor, dan admin.",
    group: "(auth)",
  },
];

const authPages: {
  href: Route;
  icon: typeof QrCode;
  num: string;
  title: string;
  description: string;
}[] = [
  {
    href: "/auth/login",
    icon: QrCode,
    num: "Auth / 1",
    title: "Masuk POS",
    description: "Login staf operasional dengan ID Staff / Email dan Kata Sandi.",
  },
  {
    href: "/auth/pin",
    icon: KeyRound,
    num: "Auth / 2",
    title: "Masuk POS (PIN)",
    description: "Akses cepat sesi operasional menggunakan 6-digit PIN numpad.",
  },
  {
    href: "/auth/outlet",
    icon: Building2,
    num: "Auth / 3",
    title: "Pilih Outlet",
    description: "Pemilihan cabang outlet aktif multi-cabang restoran.",
  },
  {
    href: "/auth/lupa-password",
    icon: HelpCircle,
    num: "Auth / 4",
    title: "Lupa Password",
    description: "Pemulihan akun via otorisasi supervisor atau tautan email.",
  },
  {
    href: "/auth/ganti-password",
    icon: Key,
    num: "Auth / 5",
    title: "Ganti Password",
    description: "Pembaruan kata sandi sementara saat pertama kali masuk.",
  },
  {
    href: "/auth/kunci-sesi",
    icon: Lock,
    num: "Auth / 6",
    title: "Kunci Sesi",
    description: "Layar lock screen saat kasir meninggalkan terminal POS.",
  },
  {
    href: "/auth/403",
    icon: ShieldAlert,
    num: "Auth / 7",
    title: "403 Permission Denied",
    description: "Otorisasi PIN supervisor untuk tindakan khusus (Void/Diskon).",
  },
  {
    href: "/auth/buka-shift",
    icon: Wallet,
    num: "Auth / 8",
    title: "Buka Shift",
    description: "Input modal uang kas fisik laci kasir sebelum transaksi.",
  },
  {
    href: "/auth/tutup-shift",
    icon: ReceiptText,
    num: "Auth / 9",
    title: "Tutup Shift",
    description: "Rekonsiliasi total penjualan, kas fisik, dan cetak laporan.",
  },
];

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col justify-center gap-10 p-6 py-12">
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
          Satu meja = satu sesi = banyak pesanan = satu tagihan. Pilih device atau alur halaman
          untuk mulai mengerjakan antarmuka yang sesuai.
        </p>
      </header>

      {/* Main Apps */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b pb-2">
          <h2 className="text-lg font-bold tracking-tight text-[#09090B]">Aplikasi Utama</h2>
          <span className="text-xs text-muted-foreground">Fase Fondasi 02</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {mainEntries.map(({ href, icon: Icon, title, description, group }) => (
            <Card
              key={href}
              className="flex flex-col justify-between transition-shadow hover:shadow-md"
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Icon className="size-5 text-muted-foreground" />
                  <span className="font-mono text-[11px] text-muted-foreground">{group}</span>
                </div>
                <CardTitle className="text-base">{title}</CardTitle>
                <CardDescription className="text-xs">{description}</CardDescription>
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
      </section>

      {/* Auth Screens */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b pb-2">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[#09090B]">
              Alur Autentikasi &amp; Shift Kasir (9 Halaman)
            </h2>
            <p className="text-xs text-muted-foreground">
              Desain FigCraft split-screen: overlay hitam &amp; canvas putih corner radius 24px.
            </p>
          </div>
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
            9 Selesai
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {authPages.map(({ href, icon: Icon, num, title, description }) => (
            <Card
              key={href}
              className="flex flex-col justify-between border-zinc-200 transition-all hover:border-zinc-400 hover:shadow-sm"
            >
              <CardHeader className="p-4 pb-2">
                <div className="flex items-center justify-between">
                  <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-zinc-700">
                    {num}
                  </span>
                  <Icon className="size-4 text-zinc-500" />
                </div>
                <CardTitle className="pt-1.5 text-sm font-semibold">{title}</CardTitle>
                <CardDescription className="line-clamp-2 text-xs">{description}</CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-2">
                <Button
                  asChild
                  size="sm"
                  variant="secondary"
                  className="h-8 w-full text-xs font-medium"
                >
                  <Link href={href}>
                    Buka Halaman <ArrowRight className="ml-1 size-3" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <footer className="border-t pt-4 text-xs text-muted-foreground">
        JaMeja Front-End — Terminal POS &amp; Manajemen Restoran
      </footer>
    </main>
  );
}
