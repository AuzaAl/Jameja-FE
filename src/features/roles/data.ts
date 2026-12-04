import type {
  BackendRoleKey,
  PermissionCategory,
  PermissionDefinition,
  SystemRoleDefinition,
} from "./types";

/** Mirrors `Jameja-BE/app/Enums/Role.php` and `database/seeders/RoleSeeder.php`. */
export const SYSTEM_ROLES: SystemRoleDefinition[] = [
  {
    role: "admin",
    name: "Admin",
    scopeLabel: "Penuh",
    description: "Otoritas penuh atas outlet, konfigurasi sistem, staff, dan pembukuan",
    isFullAccess: true,
  },
  {
    role: "supervisor",
    name: "Supervisor",
    scopeLabel: "Pengawas",
    description: "Pengawas operasional lantai, otorisasi void/refund, dan kelola akun staff",
  },
  {
    role: "kasir",
    name: "Kasir",
    scopeLabel: "Transaksi",
    description: "Pembukaan meja, transaksi pembayaran, diskon kasir, dan tutup shift",
  },
  {
    role: "waiter",
    name: "Waiter",
    scopeLabel: "Lantai",
    description: "Pelayanan meja pelanggan, pencatatan pesanan dine-in, dan antar menu",
  },
  {
    role: "kitchen",
    name: "Dapur",
    scopeLabel: "KDS",
    description: "Pengelola antrean makanan di Kitchen Display System & stok menu dapur",
  },
  {
    role: "bar",
    name: "Bar",
    scopeLabel: "BDS",
    description: "Pengelola antrean minuman di Bar Display System & stok menu bar",
  },
];

export const PERMISSION_CATEGORIES: PermissionCategory[] = [
  {
    id: "orders",
    name: "Pesanan & Penjualan",
    description: "Pencatatan order, perubahan item, pembatalan, void, dan diskon transaksi",
  },
  {
    id: "tables_payments",
    name: "Meja & Pembayaran",
    description: "Pengelolaan denah meja, penutupan sesi, pelunasan kasir, dan refund",
  },
  {
    id: "kds",
    name: "Dapur & Bar (KDS)",
    description: "Pemantauan antrean produksi makanan/minuman dan pembaruan status saji",
  },
  {
    id: "menu",
    name: "Menu & Ketersediaan",
    description: "Akses katalog menu, perubahan status stok habis/tersedia, dan harga",
  },
  {
    id: "management",
    name: "Laporan & Outlet",
    description: "Laporan penjualan, audit aktivitas, manajemen staff, dan pengaturan outlet",
  },
];

/** Exact 22 Spatie RBAC permissions seeded in `Jameja-BE/database/seeders/RoleSeeder.php`. */
export const SYSTEM_PERMISSIONS: PermissionDefinition[] = [
  // Orders
  {
    key: "orders.view",
    label: "Lihat Daftar & Detail Pesanan",
    description: "Membaca pesanan aktif maupun riwayat pesanan pada outlet bertugas",
    category: "orders",
  },
  {
    key: "orders.create",
    label: "Buat Pesanan Baru",
    description: "Menginput order dine-in atau takeaway baru melalui terminal POS",
    category: "orders",
  },
  {
    key: "orders.edit",
    label: "Ubah Item Pesanan",
    description: "Menambah atau memperbarui jumlah item pada sesi pesanan berjalan",
    category: "orders",
  },
  {
    key: "orders.cancel",
    label: "Batalkan Pesanan",
    description: "Membatalkan seluruh pesanan aktif dengan alasan audit yang tercatat",
    category: "orders",
  },
  {
    key: "orders.void",
    label: "Void Item Terkirim",
    description: "Membatalkan item yang sudah masuk ke dapur/bar (memerlukan otorisasi)",
    category: "orders",
    isSensitive: true,
  },
  {
    key: "orders.discount",
    label: "Beri Diskon Pesanan",
    description: "Menerapkan potongan harga nominal atau persentase pada tagihan meja",
    category: "orders",
    isSensitive: true,
  },

  // Tables & Payments
  {
    key: "tables.view",
    label: "Lihat Denah & Status Meja",
    description: "Memantau status meja tersedia, memesan, menunggu pembayaran, atau kotor",
    category: "tables_payments",
  },
  {
    key: "tables.manage",
    label: "Kelola Denah & Area Meja",
    description: "Menambah, mengubah tata letak meja, kapasitas kursi, dan QR meja",
    category: "tables_payments",
  },
  {
    key: "tables.close",
    label: "Tutup Meja & Selesaikan Sesi",
    description: "Mengakhiri sesi meja setelah pembayaran selesai dan membersihkan status",
    category: "tables_payments",
    isSensitive: true,
  },
  {
    key: "payments.process",
    label: "Proses Pembayaran Kasir",
    description: "Menerima pelunasan tunai, QRIS, kartu debit/kredit, dan cetak struk",
    category: "tables_payments",
  },
  {
    key: "payments.refund",
    label: "Proses Refund Pembayaran",
    description: "Melakukan pengembalian dana transaksi yang telah berstatus lunas",
    category: "tables_payments",
    isSensitive: true,
  },

  // KDS
  {
    key: "kds.kitchen.view",
    label: "Lihat Layar Dapur (KDS)",
    description: "Melihat antrean tiket pesanan makanan dan estimasi waktu masak",
    category: "kds",
  },
  {
    key: "kds.kitchen.update",
    label: "Update Status Masakan Dapur",
    description: "Mengubah progres item dapur dari Baru → Diproses → Siap Disajikan",
    category: "kds",
  },
  {
    key: "kds.bar.view",
    label: "Lihat Layar Bar (BDS)",
    description: "Melihat antrean tiket pesanan minuman pada station bar",
    category: "kds",
  },
  {
    key: "kds.bar.update",
    label: "Update Status Minuman Bar",
    description: "Mengubah progres item minuman dari Baru → Diproses → Siap Disajikan",
    category: "kds",
  },

  // Menu
  {
    key: "menu.view",
    label: "Lihat Katalog Menu",
    description: "Melihat daftar menu, kategori, harga, dan catatan ketersediaan",
    category: "menu",
  },
  {
    key: "menu.availability",
    label: "Ubah Status Stok Tersedia / Habis",
    description: "Menonaktifkan menu yang bahannya habis secara cepat saat jam operasional",
    category: "menu",
  },
  {
    key: "menu.manage",
    label: "Kelola Master Menu & Harga",
    description: "Membuat, menyunting, menghapus menu, modifier, dan routing station",
    category: "menu",
  },

  // Management
  {
    key: "reports.view",
    label: "Lihat Laporan Penjualan & Shift",
    description: "Mengakses ringkasan omset, performa item, dan rekap tutup shift kasir",
    category: "management",
  },
  {
    key: "outlets.manage",
    label: "Kelola Profil Outlet & Pengaturan",
    description: "Mengubah konfigurasi outlet, tarif pajak, service charge, dan hardware",
    category: "management",
  },
  {
    key: "users.manage",
    label: "Kelola Akun & Peran Staff",
    description: "Menambah staff baru, memperbarui PIN terminal, dan menetapkan peran",
    category: "management",
  },
  {
    key: "audit.view",
    label: "Lihat Audit Log Aktivitas",
    description: "Menelusuri catatan void, pembatalan order, diskon, dan perubahan sensitif",
    category: "management",
  },
];

const ALL_PERMISSION_KEYS = SYSTEM_PERMISSIONS.map((p) => p.key);

export const ROLE_PERMISSION_GRANTS: Record<BackendRoleKey, ReadonlySet<string>> = {
  admin: new Set(ALL_PERMISSION_KEYS),
  supervisor: new Set([
    "orders.view",
    "orders.create",
    "orders.edit",
    "orders.cancel",
    "orders.void",
    "orders.discount",
    "tables.view",
    "tables.manage",
    "tables.close",
    "payments.process",
    "payments.refund",
    "kds.kitchen.view",
    "kds.kitchen.update",
    "kds.bar.view",
    "kds.bar.update",
    "menu.view",
    "menu.availability",
    "reports.view",
    "users.manage",
    "audit.view",
  ]),
  kasir: new Set([
    "orders.view",
    "orders.create",
    "orders.edit",
    "orders.cancel",
    "orders.discount",
    "tables.view",
    "tables.close",
    "payments.process",
    "menu.view",
    "menu.availability",
    "reports.view",
  ]),
  waiter: new Set(["orders.view", "orders.create", "orders.edit", "tables.view", "menu.view"]),
  kitchen: new Set(["kds.kitchen.view", "kds.kitchen.update", "menu.view", "menu.availability"]),
  bar: new Set(["kds.bar.view", "kds.bar.update", "menu.view", "menu.availability"]),
};
