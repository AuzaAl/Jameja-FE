# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

JaMeja melayani ekosistem operasional restoran **dine-in** secara menyeluruh lintas peran dan perangkat:

- **Kasir & Supervisor (`(staff)/pos/*`, `(staff)/supervisor`) — Desktop & Tablet Landscape:** Mengelola denah meja, membuka/memindah/menggabung meja, membuat pesanan, split bill, memproses pembayaran akhir, serta membuka dan menutup shift kasir dengan kontrol PIN.
- **Pelayan / Waiter (`(staff)/waiter/*`) — Mobile / Tablet:** Memantau denah meja, mencatat pesanan cepat di sisi meja, merespons panggilan tamu, dan mengantar pesanan siap saji.
- **Dapur & Bar (`(kds)/kitchen/*`, `(bds)/bar/*`) — Display Landscape:** Menerima, memproses, dan menandai tiket pesanan masuk per station (`Preparing` → `Ready`) secara real-time.
- **Pelanggan Meja (`(customer)/qr/[meja]/*`) — Mobile Portrait:** Memindai QR meja untuk melihat menu, memesan tambahan dalam sesi meja yang sama, memantau status pesanan, memanggil pelayan, dan membayar tagihan secara mandiri (QRIS/E-Wallet/Card/Cash).
- **Admin & Owner (`(admin)/admin/*`) — Desktop:** Mengelola katalog menu, kategori, station dapur/bar, denah meja & QR, metode pembayaran & pajak, laporan penjualan, staf, serta hak akses peran.

## Product Purpose

Menyatukan alur pemesanan pelanggan berbasis QR meja dan operasional kasir/pelayan/dapur/bar dalam satu sesi meja terpusat agar pelayanan dine-in lebih cepat, akurat, dan sinkron tanpa duplikasi pencatatan atau kehilangan pesanan saat jam sibuk.

## Positioning

- **1 Meja = 1 Table Session = Banyak Order = 1 Tagihan:** Pelanggan, waiter, dan kasir berbagi sesi meja yang sama dari server, sehingga pesanan susulan langsung terakumulasi ke satu tagihan akhir (bayar di kasir atau self-QRIS).
- **Routing Multi-Station Real-Time (KDS & BDS):** Item pesanan otomatis diarahkan ke Kitchen Display System (`/kitchen`) dan Bar Display System (`/bar`) serta tersinkronisasi real-time melalui Laravel Reverb / Echo.
- **Ketahanan Jaringan Restoran:** Menggunakan TanStack Query dengan persistensi lokal agar operasional tetap tangguh saat koneksi Wi-Fi restoran tidak stabil.
- **Kontrol Operasional Meja & Shift Ketat:** Mendukung transfer meja, gabung meja, split bill, otorisasi PIN supervisor untuk diskon/void, serta rekonsiliasi buka/tutup shift kasir.

## Operating Context

- Aplikasi frontend (`Jameja-FE`, Next.js 16 App Router) terpisah dari backend Laravel (`Jameja-BE`), berkomunikasi melalui Axios dengan autentikasi Laravel Sanctum SPA cookie dan WebSocket Laravel Echo (Pusher protocol → Reverb).
- Server adalah sumber kebenaran (_source of truth_) untuk seluruh data sesi meja, keranjang bersama, pesanan, dan tagihan (~90% TanStack Query); state lokal browser hanya dipakai untuk tampilan UI sementara (~10% Zustand).
- Halaman staf dan admin dilindungi autentikasi dan RBAC per peran (`admin`, `owner`, `supervisor`, `kasir`, `waiter`, `kitchen`, `bar`), sementara halaman QR pelanggan diisolasi per sesi meja dan tidak diindeks mesin pencari.

## Capabilities and Constraints

- **Bahasa Utama:** Bahasa Indonesia sebagai bahasa utama label operasional, navigasi, dan antarmuka pelanggan.
- **Mata Uang:** Rupiah (`IDR` / `Rp`) untuk seluruh transaksi nyata di sistem (catatan: beberapa teks contoh/mock awal masih memuat format `$` dan perlu diselaraskan ke `Rp`).
- **Pembagian State Ketat:** Keranjang pesanan bersama tidak boleh disimpan di client-only store (Zustand) agar sinkronisasi antara pelanggan A, pelanggan B, dan kasir tetap konsisten.
- **Keamanan Sesi & Auth:** Autentikasi berbasis `httpOnly` cookie di origin API (`Jameja-BE`), dengan guard rute optimistik di `src/proxy.ts`.

## Brand Commitments

- **Nama Produk:** JaMeja (POS restoran dine-in + QR table ordering).
- **Gaya Komunikasi UI:** Langsung, operasional, tanpa ambiguitas—label memakai kata benda dan kata kerja aksi yang jelas agar staf tidak ragu saat jam sibuk.
- **Dokumentasi Desain Eksisting:** `JAMEJA-DESIGN.md` telah ada di repositori sebagai rujukan sistem desain internal proyek.

## Evidence on Hand

- `README.md` — Arsitektur stack, pembagian state server vs UI, dan peta route group per perangkat.
- `JAMEJA-DESIGN.md` — Spesifikasi sistem desain internal JaMeja POS.
- `jameja-mobile-qr-system.md` & `jameja-pos-design.md` — Dokumentasi alur mobile QR dan POS.
- Implementasi UI & route eksisting di `src/app/` (`(admin)`, `(auth)`, `(bds)`, `(customer)`, `(kds)`, `(staff)`, `(system)`) dan `src/features/`.

## Product Principles

1. **Satu Sesi Meja, Satu Kebenaran Server:** Seluruh pesanan dari QR pelanggan maupun terminal staf bermuara ke satu Table Session di server tanpa state keranjang terpecah.
2. **Kejelasan Operasional di Jam Sibuk:** Setiap peran hanya melihat kontrol yang relevan dengan perangkat dan tugasnya—ringkas, cepat dipindai, dan minim konfirmasi yang menghambat.
3. **Sinkronisasi Real-Time & Tangguh Offline:** Perubahan status meja, tiket dapur/bar, dan panggilan tamu langsung tersebar lintas perangkat, dengan degradasi aman saat jaringan tersendat.
4. **Kontrol Finansial yang Dapat Diaudit:** Diskon, pembatalan item, split bill, pindah/gabung meja, dan tutup shift wajib mengikuti alur otorisasi dan jejak transaksi yang jelas.

## Accessibility & Inclusion

- **Target Sentuh Minimum:** Minimal `44px` pada kontrol aksi utama di tablet POS dan perangkat mobile pelanggan/waiter (kepatuhan WCAG AA).
- **Keterbacaan di Pencahayaan Restoran:** Kontras teks tinggi dan angka tabular (`tabular-nums`) untuk nominal harga, timer pesanan, dan kuantitas agar mudah dipindai sekilas tanpa bergeser.
