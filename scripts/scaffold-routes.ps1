# Generates scaffold pages for every route in struktur-route.html.
# Run from the Jameja-FE root. Safe to re-run: existing files are skipped.

$ErrorActionPreference = "Stop"
$Root = Join-Path $PSScriptRoot "..\src\app"

# group, path, title, device, tags
$Pages = @(
  # ---- (auth) ------------------------------------------------------------
  @("(auth)", "auth/login", "Login staff", "Desktop", @()),
  @("(auth)", "auth/pin", "Login PIN kasir dan waiter", "Desktop, Tablet", @()),
  @("(auth)", "auth/outlet", "Pilih outlet (multi cabang)", "Desktop", @()),
  @("(auth)", "auth/lupa-password", "Lupa password dan reset", "Desktop", @()),
  @("(auth)", "auth/ganti-password", "Wajib ganti password", "Desktop", @()),
  @("(auth)", "auth/kunci-sesi", "Kunci otomatis dan logout", "Desktop", @()),

  # ---- (customer) --------------------------------------------------------
  @("(customer)", "qr/[meja]/menu", "Menu digital", "HP", @()),
  @("(customer)", "qr/[meja]/menu/[item]", "Detail menu (qty, modifier)", "HP", @()),
  @("(customer)", "qr/[meja]/cart", "Keranjang", "HP", @()),
  @("(customer)", "qr/[meja]/status", "Status pesanan realtime", "HP", @()),
  @("(customer)", "qr/[meja]/bill", "Tagihan", "HP", @()),
  @("(customer)", "qr/[meja]/bayar", "Bayar mandiri (QRIS)", "HP", @()),
  @("(customer)", "qr/[meja]/panggil", "Panggil pelayan", "HP", @("Celah")),

  # ---- (staff) POS -------------------------------------------------------
  @("(staff)", "pos", "Dashboard hari ini", "Desktop", @()),
  @("(staff)", "pos/meja", "Table View (status meja)", "Desktop, Tablet", @()),
  @("(staff)", "pos/meja/open-table", "Buka meja (buat session)", "Desktop, Tablet", @()),
  @("(staff)", "pos/meja/pindah-meja", "Pindah meja", "Desktop, Tablet", @("Celah")),
  @("(staff)", "pos/meja/gabung-meja", "Gabung meja (satu grup)", "Desktop", @("Celah")),
  @("(staff)", "pos/order/baru", "Input pesanan baru", "Desktop, Tablet", @()),
  @("(staff)", "pos/order/baru/dine-in", "Makan di tempat (wajib table session)", "Desktop, Tablet", @()),
  @("(staff)", "pos/order/baru/takeaway", "Bawa pulang (tanpa meja)", "Desktop", @()),
  @("(staff)", "pos/order/[id]", "Detail order (edit, void)", "Desktop", @()),
  @("(staff)", "pos/order/[id]/tambah-item", "Tambah item ke session", "Desktop, Tablet", @()),
  @("(staff)", "pos/order/[id]/batalkan", "Batalkan (simpan alasan)", "Desktop", @()),
  @("(staff)", "pos/bayar", "Proses bayar dan close table", "Desktop", @()),
  @("(staff)", "pos/minta-bill", "Inbox minta bill dan notif PAID", "Desktop", @("Celah")),
  @("(staff)", "pos/transaksi", "Riwayat transaksi", "Desktop", @()),

  # ---- (staff) waiter ----------------------------------------------------
  @("(staff)", "waiter/meja", "Table View waiter", "Tablet", @()),
  @("(staff)", "waiter/order", "Bantu input order", "Tablet", @()),
  @("(staff)", "waiter/siap-antar", "Siap antar, tandai Served", "Tablet", @()),
  @("(staff)", "waiter/panggilan", "Panggilan pelanggan (notif)", "Tablet", @("Celah")),

  # ---- (kds) -------------------------------------------------------------
  @("(kds)", "kitchen", "Order baru (masuk dan bunyi)", "Display", @()),
  @("(kds)", "kitchen/preparing", "Sedang diproses", "Display", @()),
  @("(kds)", "kitchen/ready", "Siap diantar", "Display", @()),

  # ---- (admin) -----------------------------------------------------------
  @("(admin)", "admin", "Dashboard KPI dan grafik", "Desktop", @()),
  @("(admin)", "admin/menu", "Menu dan kategori", "Desktop", @()),
  @("(admin)", "admin/menu/kategori", "Kategori menu", "Desktop", @()),
  @("(admin)", "admin/menu/station", "Kitchen station (routing)", "Desktop", @()),
  @("(admin)", "admin/meja", "Meja dan QR (generate, print)", "Desktop", @()),
  @("(admin)", "admin/user", "User dan role", "Desktop", @()),
  @("(admin)", "admin/pembayaran", "Metode bayar dan QRIS", "Desktop", @()),
  @("(admin)", "admin/laporan", "Laporan penjualan", "Desktop", @()),
  @("(admin)", "admin/settings", "Pengaturan", "Desktop", @()),
  @("(admin)", "admin/settings/profil", "Akun staff", "Desktop", @()),
  @("(admin)", "admin/settings/outlet", "Info cabang dan jam operasional", "Desktop", @()),
  @("(admin)", "admin/settings/operasional", "Pajak, service, bayar di akhir, rounding", "Desktop", @("Celah")),
  @("(admin)", "admin/settings/shift-kasir", "Buka dan tutup shift, hitung uang", "Desktop", @("Celah")),
  @("(admin)", "admin/settings/print", "Printer struk dan dapur", "Desktop", @()),
  @("(admin)", "admin/settings/notifikasi", "Preferensi notif dan suara", "Desktop", @()),
  @("(admin)", "admin/settings/roles", "Matriks hak akses", "Desktop", @()),

  # ---- (system) ----------------------------------------------------------
  @("(system)", "error/403", "Akses ditolak", "Semua role", @()),
  @("(system)", "error/404", "Halaman tidak ditemukan", "Semua role", @()),
  @("(system)", "error/offline", "Koneksi terputus", "Semua role", @()),
  @("(system)", "error/qr-expired", "Sesi QR sudah ditutup", "HP", @("Celah")),
  @("(system)", "error/loading", "Splash dan sinkronisasi", "Semua role", @())
)

$created = 0
$skipped = 0

foreach ($p in $Pages) {
  $group = $p[0]
  $route = $p[1]
  $title = $p[2]
  $device = $p[3]
  $tags = $p[4]

  $dir = Join-Path $Root (Join-Path $group $route)
  New-Item -ItemType Directory -Force -Path $dir | Out-Null

  $file = Join-Path $dir "page.tsx"
  if (Test-Path $file) { $skipped++; continue }

  $routeLiteral = "/" + $route
  $tagsLiteral = ($tags | ForEach-Object { '"' + $_ + '"' }) -join ", "
  $desc = "Scaffold page. Build the real UI from the design tasks (03.x)."

  $content = @"
import { PagePlaceholder } from "@/components/page-placeholder";

export default function Page() {
  return (
    <PagePlaceholder
      title="$title"
      route="$routeLiteral"
      description="$desc"
      device="$device"
      tags={[$tagsLiteral]}
    />
  );
}
"@

  [System.IO.File]::WriteAllText($file, $content, (New-Object System.Text.UTF8Encoding $false))
  $created++
}

Write-Host "Created: $created  Skipped (already existed): $skipped"
