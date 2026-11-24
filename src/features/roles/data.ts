import type { PermissionCategory, PermissionItem, RoleInfo, RolePermissionsMatrix } from "./types";

export const ROLE_INFOS: RoleInfo[] = [
  {
    role: "owner",
    name: "Owner",
    description: "Pemilik usaha dengan otoritas absolut di seluruh outlet & finansial",
    badgeTone:
      "bg-purple-100 text-purple-800 border-specular-status [--specular-color:#A855F7] dark:bg-purple-950/60 dark:text-purple-300",
    isImmutable: true,
  },
  {
    role: "admin",
    name: "Admin",
    description: "Pengelola operasional sistem, user, inventori, dan pengaturan umum",
    badgeTone:
      "bg-blue-100 text-blue-800 border-specular-status [--specular-color:#3B82F6] dark:bg-blue-950/60 dark:text-blue-300",
  },
  {
    role: "supervisor",
    name: "Supervisor",
    description: "Pengawas lantai, otorisasi void/refund, shift kasir, dan penanganan eskalasi",
    badgeTone:
      "bg-indigo-100 text-indigo-800 border-specular-status [--specular-color:#6366F1] dark:bg-indigo-950/60 dark:text-indigo-300",
  },
  {
    role: "kasir",
    name: "Kasir",
    description: "Penanggung jawab transaksi pembayaran, cetak struk, dan buka/tutup kas",
    badgeTone:
      "bg-emerald-100 text-emerald-800 border-specular-status [--specular-color:#10B981] dark:bg-emerald-950/60 dark:text-emerald-300",
  },
  {
    role: "waiter",
    name: "Waiter",
    description: "Pelayanan meja pelanggan, input pesanan, panggil pelayan, dan antar menu",
    badgeTone:
      "bg-amber-100 text-amber-800 border-specular-status [--specular-color:#F59E0B] dark:bg-amber-950/60 dark:text-amber-300",
  },
  {
    role: "kitchen",
    name: "Kitchen",
    description: "Juru masak dapur pengelola antrean makanan (KDS) dan stok menu dapur",
    badgeTone:
      "bg-rose-100 text-rose-800 border-specular-status [--specular-color:#F43F5E] dark:bg-rose-950/60 dark:text-rose-300",
  },
  {
    role: "bar",
    name: "Bar",
    description: "Barista/Bartender pengelola antrean minuman (Bar KDS) dan stok bahan bar",
    badgeTone:
      "bg-cyan-100 text-cyan-800 border-specular-status [--specular-color:#06B6D4] dark:bg-cyan-950/60 dark:text-cyan-300",
  },
];

export const PERMISSION_CATEGORIES: PermissionCategory[] = [
  {
    id: "pos",
    name: "Operasional POS & Meja",
    description: "Hak akses interaksi meja pelanggan, buka sesi, dan penerimaan pesanan",
    iconName: "Users",
  },
  {
    id: "cashier",
    name: "Kasir & Pembayaran",
    description: "Pemrosesan transaksi, diskon, void item, dan tutup shift kasir",
    iconName: "CreditCard",
  },
  {
    id: "kds",
    name: "Dapur & Bar (KDS)",
    description: "Antrean masak di Kitchen Display System dan status penyajian menu",
    iconName: "CookingPot",
  },
  {
    id: "menu",
    name: "Menu & Inventori",
    description: "Manajemen katalog menu, ubah harga, dan saklar stok habis/tersedia",
    iconName: "Receipt",
  },
  {
    id: "reports",
    name: "Laporan & Finansial",
    description: "Akses laporan penjualan harian, shift audit, dan ekspor data pembukuan",
    iconName: "Clock",
  },
  {
    id: "settings",
    name: "Konfigurasi & Pengguna",
    description: "Pengelolaan staf, printer kasir, profil outlet, dan matriks hak akses",
    iconName: "Shield",
  },
];

export const PERMISSIONS: PermissionItem[] = [
  // --- POS ---
  {
    id: "pos_view_floor",
    code: "pos:view_floor",
    label: "Lihat Denah Lantai & Status Meja",
    description: "Melihat visualisasi denah meja, kapasitas, dan durasi pelanggan",
    category: "pos",
  },
  {
    id: "pos_open_table",
    code: "pos:open_table",
    label: "Buka Sesi Meja Baru",
    description: "Membuka sesi meja kosong untuk pelanggan dine-in",
    category: "pos",
  },
  {
    id: "pos_create_order",
    code: "pos:create_order",
    label: "Input Pesanan Tambahan",
    description: "Memasukkan menu tambahan ke dalam pesanan meja aktif",
    category: "pos",
  },
  {
    id: "pos_move_table",
    code: "pos:move_table",
    label: "Pindah / Gabung Meja",
    description: "Memindahkan tamu atau menggabungkan tagihan antar meja",
    category: "pos",
  },
  {
    id: "pos_handle_call",
    code: "pos:handle_call",
    label: "Menangani Panggilan Pelayan",
    description: "Menanggapi dan menyelesaikan permintaan panggilan staf dari meja",
    category: "pos",
  },

  // --- Kasir ---
  {
    id: "cashier_process_payment",
    code: "cashier:process_payment",
    label: "Proses Transaksi Pembayaran",
    description: "Menerima pelunasan tagihan melalui Tunai, QRIS, atau Kartu EDC",
    category: "cashier",
  },
  {
    id: "cashier_close_table",
    code: "cashier:close_table",
    label: "Tutup Meja & Selesaikan Sesi",
    description: "Mengosongkan status meja setelah seluruh tagihan lunas",
    category: "cashier",
  },
  {
    id: "cashier_manage_shift",
    code: "cashier:manage_shift",
    label: "Kelola Shift Kasir (Buka/Tutup)",
    description: "Memulai modal kas awal dan melakukan rekapitulasi setoran kas",
    category: "cashier",
  },
  {
    id: "cashier_reprint_receipt",
    code: "cashier:reprint_receipt",
    label: "Cetak Ulang Struk / Salinan Bill",
    description: "Mencetak kembali tanda terima pembayaran transaksi sebelumnya",
    category: "cashier",
  },
  {
    id: "cashier_apply_discount",
    code: "cashier:apply_discount",
    label: "Beri Diskon / Potongan Manual",
    description: "Memberikan diskon kustom atau voucher promosi manual pada tagihan",
    category: "cashier",
    isHighRisk: true,
  },
  {
    id: "cashier_void_order",
    code: "cashier:void_order",
    label: "Batalkan Pesanan (Void Order)",
    description: "Membatalkan item yang sudah dikirim ke dapur atau menghapus order",
    category: "cashier",
    isHighRisk: true,
  },
  {
    id: "cashier_refund",
    code: "cashier:refund",
    label: "Pengembalian Dana (Refund)",
    description: "Mengembalikan dana untuk transaksi yang telah dibayar",
    category: "cashier",
    isHighRisk: true,
  },

  // --- KDS ---
  {
    id: "kds_view_queue",
    code: "kds:view_queue",
    label: "Lihat Antrean Dapur & Bar",
    description: "Memantau tiket pesanan masuk secara real-time di layar stasiun",
    category: "kds",
  },
  {
    id: "kds_update_cooking",
    code: "kds:update_cooking",
    label: "Mulai Memasak (Proses Menu)",
    description: "Mengubah status item pesanan dari antre menjadi sedang diproses",
    category: "kds",
  },
  {
    id: "kds_mark_ready",
    code: "kds:mark_ready",
    label: "Tandai Siap Saji / Panggil Waiter",
    description: "Menandai menu selesai dimasak dan memicu notifikasi ke pelayan",
    category: "kds",
  },

  // --- Menu ---
  {
    id: "menu_toggle_stock",
    code: "menu:toggle_stock",
    label: "Ubah Ketersediaan Menu (Sold Out)",
    description: "Menonaktifkan sementara menu yang kehabisan bahan baku",
    category: "menu",
  },
  {
    id: "menu_edit_prices",
    code: "menu:edit_prices",
    label: "Edit Harga & Variasi Menu",
    description: "Mengubah nominal harga dasar, topping, atau ukuran menu",
    category: "menu",
    isHighRisk: true,
  },
  {
    id: "menu_manage_catalog",
    code: "menu:manage_catalog",
    label: "Tambah / Hapus Katalog Menu",
    description: "Membuat resep baru, foto menu, dan kategori makanan/minuman",
    category: "menu",
  },

  // --- Reports ---
  {
    id: "reports_view_daily",
    code: "reports:view_daily",
    label: "Lihat Omset & Laporan Harian",
    description: "Melihat grafik penjualan kotor, diskon, dan metode pembayaran",
    category: "reports",
  },
  {
    id: "reports_shift_recap",
    code: "reports:shift_recap",
    label: "Lihat Rekapitulasi Shift Kasir",
    description: "Melihat selisih kas fisik vs pencatatan sistem setiap shift kasir",
    category: "reports",
  },
  {
    id: "reports_export_data",
    code: "reports:export_data",
    label: "Ekspor Laporan (Excel / CSV / PDF)",
    description: "Mengunduh berkas laporan pembukuan untuk kebutuhan akuntansi",
    category: "reports",
    isHighRisk: true,
  },
  {
    id: "reports_view_audit",
    code: "reports:view_audit",
    label: "Lihat Log Audit & Aktivitas Staf",
    description: "Menelusuri riwayat siapa yang melakukan void, buka laci, atau diskon",
    category: "reports",
    isHighRisk: true,
  },

  // --- Settings ---
  {
    id: "settings_manage_staff",
    code: "settings:manage_staff",
    label: "Kelola Pengguna & PIN Staf",
    description: "Mendaftarkan karyawan baru, menonaktifkan akun, dan reset PIN",
    category: "settings",
    isHighRisk: true,
  },
  {
    id: "settings_manage_matrix",
    code: "settings:manage_matrix",
    label: "Ubah Matriks Hak Akses (RBAC)",
    description: "Mengatur izin dan hak akses tiap role di halaman ini",
    category: "settings",
    isHighRisk: true,
  },
  {
    id: "settings_printers",
    code: "settings:printers",
    label: "Konfigurasi Printer & Perangkat",
    description: "Menghubungkan printer kasir Bluetooth/LAN dan printer dapur",
    category: "settings",
  },
  {
    id: "settings_outlet_profile",
    code: "settings:outlet_profile",
    label: "Pengaturan Outlet & Pajak PB1",
    description: "Mengubah nama resto, persentase PB1 (10%), dan service charge",
    category: "settings",
    isHighRisk: true,
  },
];

/**
 * Matriks Hak Akses Default (Standard Industry Best Practices untuk F&B POS)
 */
export const DEFAULT_ROLE_PERMISSIONS: RolePermissionsMatrix = {
  // Owner selalu true untuk semua
  owner: PERMISSIONS.reduce<Record<string, boolean>>((acc, p) => {
    acc[p.id] = true;
    return acc;
  }, {}),

  // Admin memiliki akses manajemen penuh
  admin: {
    pos_view_floor: true,
    pos_open_table: true,
    pos_create_order: true,
    pos_move_table: true,
    pos_handle_call: true,
    cashier_process_payment: true,
    cashier_close_table: true,
    cashier_manage_shift: true,
    cashier_reprint_receipt: true,
    cashier_apply_discount: true,
    cashier_void_order: true,
    cashier_refund: true,
    kds_view_queue: true,
    kds_update_cooking: true,
    kds_mark_ready: true,
    menu_toggle_stock: true,
    menu_edit_prices: true,
    menu_manage_catalog: true,
    reports_view_daily: true,
    reports_shift_recap: true,
    reports_export_data: true,
    reports_view_audit: true,
    settings_manage_staff: true,
    settings_manage_matrix: true,
    settings_printers: true,
    settings_outlet_profile: true,
  },

  // Supervisor fokus pengawasan operasional, void, dan rekap
  supervisor: {
    pos_view_floor: true,
    pos_open_table: true,
    pos_create_order: true,
    pos_move_table: true,
    pos_handle_call: true,
    cashier_process_payment: true,
    cashier_close_table: true,
    cashier_manage_shift: true,
    cashier_reprint_receipt: true,
    cashier_apply_discount: true,
    cashier_void_order: true,
    cashier_refund: true,
    kds_view_queue: true,
    kds_update_cooking: true,
    kds_mark_ready: true,
    menu_toggle_stock: true,
    menu_edit_prices: false,
    menu_manage_catalog: false,
    reports_view_daily: true,
    reports_shift_recap: true,
    reports_export_data: false,
    reports_view_audit: true,
    settings_manage_staff: false,
    settings_manage_matrix: false,
    settings_printers: true,
    settings_outlet_profile: false,
  },

  // Kasir fokus pembayaran, meja, shift, dan cetak struk (Void butuh Supervisor)
  kasir: {
    pos_view_floor: true,
    pos_open_table: true,
    pos_create_order: true,
    pos_move_table: true,
    pos_handle_call: true,
    cashier_process_payment: true,
    cashier_close_table: true,
    cashier_manage_shift: true,
    cashier_reprint_receipt: true,
    cashier_apply_discount: false, // Perlu supervisor
    cashier_void_order: false, // Perlu supervisor
    cashier_refund: false, // Perlu supervisor
    kds_view_queue: false,
    kds_update_cooking: false,
    kds_mark_ready: false,
    menu_toggle_stock: true,
    menu_edit_prices: false,
    menu_manage_catalog: false,
    reports_view_daily: false,
    reports_shift_recap: true,
    reports_export_data: false,
    reports_view_audit: false,
    settings_manage_staff: false,
    settings_manage_matrix: false,
    settings_printers: false,
    settings_outlet_profile: false,
  },

  // Waiter fokus meja dan pemesanan
  waiter: {
    pos_view_floor: true,
    pos_open_table: true,
    pos_create_order: true,
    pos_move_table: true,
    pos_handle_call: true,
    cashier_process_payment: false,
    cashier_close_table: false,
    cashier_manage_shift: false,
    cashier_reprint_receipt: false,
    cashier_apply_discount: false,
    cashier_void_order: false,
    cashier_refund: false,
    kds_view_queue: true,
    kds_update_cooking: false,
    kds_mark_ready: true,
    menu_toggle_stock: false,
    menu_edit_prices: false,
    menu_manage_catalog: false,
    reports_view_daily: false,
    reports_shift_recap: false,
    reports_export_data: false,
    reports_view_audit: false,
    settings_manage_staff: false,
    settings_manage_matrix: false,
    settings_printers: false,
    settings_outlet_profile: false,
  },

  // Kitchen fokus KDS makanan & ketersediaan menu dapur
  kitchen: {
    pos_view_floor: false,
    pos_open_table: false,
    pos_create_order: false,
    pos_move_table: false,
    pos_handle_call: false,
    cashier_process_payment: false,
    cashier_close_table: false,
    cashier_manage_shift: false,
    cashier_reprint_receipt: false,
    cashier_apply_discount: false,
    cashier_void_order: false,
    cashier_refund: false,
    kds_view_queue: true,
    kds_update_cooking: true,
    kds_mark_ready: true,
    menu_toggle_stock: true,
    menu_edit_prices: false,
    menu_manage_catalog: false,
    reports_view_daily: false,
    reports_shift_recap: false,
    reports_export_data: false,
    reports_view_audit: false,
    settings_manage_staff: false,
    settings_manage_matrix: false,
    settings_printers: false,
    settings_outlet_profile: false,
  },

  // Bar fokus KDS minuman & ketersediaan bahan bar
  bar: {
    pos_view_floor: false,
    pos_open_table: false,
    pos_create_order: false,
    pos_move_table: false,
    pos_handle_call: false,
    cashier_process_payment: false,
    cashier_close_table: false,
    cashier_manage_shift: false,
    cashier_reprint_receipt: false,
    cashier_apply_discount: false,
    cashier_void_order: false,
    cashier_refund: false,
    kds_view_queue: true,
    kds_update_cooking: true,
    kds_mark_ready: true,
    menu_toggle_stock: true,
    menu_edit_prices: false,
    menu_manage_catalog: false,
    reports_view_daily: false,
    reports_shift_recap: false,
    reports_export_data: false,
    reports_view_audit: false,
    settings_manage_staff: false,
    settings_manage_matrix: false,
    settings_printers: false,
    settings_outlet_profile: false,
  },
};
