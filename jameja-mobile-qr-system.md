# JaMeja Mobile QR System — Context, Rules & Design Specification (DESIGN.md)

> **Single Source of Truth (SSOT)** untuk seluruh pengalaman digital pelanggan (_Customer Self-Order & Pay Experience_) via Web Mobile QR (390×844 px) pada ekosistem restoran **JaMeja**.
>
> Menggabungkan tiga pilar dokumentasi ke dalam satu acuan terpadu:
>
> 1. **System Context & Business Architecture**: Alur perjalanan pelanggan meja makan, siklus sesi meja, integrasi KDS dapur & Kasir POS, data contract, dan mitigasi _edge cases_.
> 2. **Design Foundations & Operational Rules**: Disiplin tipografi (SemiBold over Bold), Fav Border Styles, ergonomi sentuh WCAG 2.2 Level AA, 4px grid, nested corner radius, dan _Anti-AI Slop_.
> 3. **Design System Specification (DESIGN.md)**: Token desain lengkap (warna, tipografi, radius, shadow), spesifikasi komponen reusable, dan **analisis mendalam setiap UI dari 18 artboard kanvas FigCraft**.

---

## 🗺️ DAFTAR ISI

- [BAGIAN 1: SISTEM KONTEKS & ARSITEKTUR BISNIS (CONTEXT)](#bagian-1-sistem-konteks--arsitektur-bisnis-context)
  - [1.1 Visi & Model Interaksi Tamu Meja](#11-visi--model-interaksi-tamu-meja)
  - [1.2 Peta 18 Artboard Eksisting di Kanvas (Studi Kasus Meja T-4)](#12-peta-18-artboard-eksisting-di-kanvas-studi-kasus-meja-t-4)
  - [1.3 Diagram Alur Pengalaman Tamu (End-to-End User Journey)](#13-diagram-alur-pengalaman-tamu-end-to-end-user-journey)
  - [1.4 Tripartit Sinkronisasi Real-Time (QR ↔ KDS ↔ POS)](#14-tripartit-sinkronisasi-real-time-qr--kds--pos)
  - [1.5 Lifecycle Sesi Meja & State Machine](#15-lifecycle-sesi-meja--state-machine)
  - [1.6 Mitigasi Edge Cases & Failure Recovery](#16-mitigasi-edge-cases--failure-recovery)
- [BAGIAN 2: ATURAN & STANDAR OPERASIONAL (RULES)](#bagian-2-aturan--standar-operasional-rules)
  - [2.1 Disiplin Tipografi: Standar SemiBold (Anti-Bold Policy)](#21-disiplin-tipografi-standar-semibold-anti-bold-policy)
  - [2.2 Fav Border Styles (ID: 17179875895) & Directional Gradients](#22-fav-border-styles-id-17179875895--directional-gradients)
  - [2.3 Standar Tombol & Ergonomi Sentuh (WCAG 2.2 AA)](#23-standar-tombol--ergonomi-sentuh-wcag-22-aa)
  - [2.4 Disiplin Grid 4px & Rumus Nested Corner Radius](#24-disiplin-grid-4px--rumus-nested-corner-radius)
  - [2.5 Anti-AI Slop & Visual Restraint](#25-anti-ai-slop--visual-restraint)
  - [2.6 FigCraft Engine Implementation Gotchas](#26-figcraft-engine-implementation-gotchas)
- [BAGIAN 3: DESIGN SYSTEM SPECIFICATION (DESIGN.MD)](#bagian-3-design-system-specification-designmd)
  - [3.1 Token Warna Primitif & Semantik](#31-token-warna-primitif--semantik)
  - [3.2 Skala Tipografi & Penerapan](#32-skala-tipografi--penerapan)
  - [3.3 Token Spacing, Padding, & Elevation](#33-token-spacing-padding--elevation)
  - [3.4 Anatomi & Spesifikasi Komponen Reusable](#34-anatomi--spesifikasi-komponen-reusable)
  - [3.5 Analisis Mendalam Setiap UI (18 Artboard Kanvas)](#35-analisis-mendalam-setiap-ui-18-artboard-kanvas)

---

# BAGIAN 1: SISTEM KONTEKS & ARSITEKTUR BISNIS (CONTEXT)

## 1.1 Visi & Model Interaksi Tamu Meja

JaMeja Mobile QR dirancang untuk memberikan pengalaman memesan hidangan (_dine-in self ordering_) dan pelunasan mandiri yang instan, anggun, dan tanpa hambatan.

- **Tanpa Hambatan Registrasi (Zero App Friction)**: Pelanggan tidak perlu mengunduh aplikasi native dari app store atau mendaftar password rumit. Sesi instan terikat pada URL QR token terenkripsi yang menempel secara fisik di meja (contoh: Meja `T-4`).
- **Session-Driven Identity**: Begitu QR dipindai, browser membuka `/qr/T-4/menu` dengan token sesi aktif. Sesi ini menyimpan state keranjang bersama meja, daftar pesanan aktif, hingga tagihan akumulatif.
- **Tiga Pilar Layanan Utama**:
  1. _Eksplorasi Rasa_: Menampilkan menu dengan visual menggugah, deskripsi bumbu autentik, label alergen, dan kustomisasi menu fleksibel.
  2. _Transparansi Operasional_: Melacak status antrean dapur secara _live_ tanpa perlu menebak kapan makanan tiba.
  3. _Kedaulatan Pembayaran_: Memberikan kebebasan penuh bagi tamu untuk membayar di meja via QRIS / E-Wallet, meminta mesin EDC kartu diantar ke meja, atau membayar tunai ke kasir.

---

## 1.2 Peta 23 Artboard di Kanvas (Studi Kasus Meja T-4)

Seluruh pengalaman pelanggan di kanvas FigCraft diuji menggunakan skenario konkret **Meja T-4** dengan 23 layar (resolusi standar viewport mobile modern **390 × 844 px**):

|   No   | Nama Screen di Kanvas            |    Node ID    | Rute URL                      | Peran & Fungsi Bisnis                                                                                                                            |
| :----: | -------------------------------- | :-----------: | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **1**  | `1. Menu Utama`                  | `17179878779` | `/qr/T-4/menu`                | Katalog menu utama, pencarian, filter kategori, dan dock keranjang mengambang.                                                                   |
| **2**  | `1b. Notification Center`        | `17179880847` | `/qr/T-4/notifications`       | Pusat notifikasi aktivitas meja: update masak, status panggilan, promo aktif.                                                                    |
| **3**  | `1c. Menu Utama (Pesanan Aktif)` | `17179881143` | `/qr/T-4/menu`                | Tampilan katalog menu saat meja sudah memiliki pesanan yang sedang dimasak di dapur.                                                             |
| **4**  | `1d. State QR Expired`           | `17179882799` | `/qr/expired`                 | State keamanan saat sesi QR meja telah ditutup/diselesaikan kasir. Opsi scan ulang.                                                              |
| **5**  | `2. Detail Item`                 | `17179878885` | `/qr/T-4/menu/butter-chicken` | Tampilan hero item hidangan, foto menu, porsi, catatan alergi, dan penambahan cepat.                                                             |
| **6**  | `3. Kustomisasi & Modifier`      | `17179878943` | `/qr/T-4/custom`              | Bottom sheet modifier: level kepedasan, pilihan topping, ekstra nasi, minuman pendamping.                                                        |
| **7**  | `4. Keranjang Pesanan`           | `17179879005` | `/qr/T-4/cart`                | Rincian pesanan, ubah modifier/qty, kode voucher promo, dan Ticket Breakdown Card dengan side notch cutouts.                                     |
| **8**  | `4b. State Keranjang Kosong`     | `17179882733` | `/qr/cart/empty`              | Empty state ramah saat cart 0 item, rekomendasi hidangan cepat, dan CTA jelajah menu.                                                            |
| **9**  | `4c. Sold-Out Guard Checkout`    | `17179882754` | `/qr/cart/sold-out`           | Modal guard alert saat stok item habis di dapur tepat saat tombol checkout ditekan.                                                              |
| **10** | `5. Status Pesanan`              | `17179879093` | `/qr/T-4/status`              | Pelacakan real-time 3 tahap dapur (_Diterima_ → _Dimasak_ → _Disajikan_) + estimasi waktu.                                                       |
| **11** | `6. Tagihan / Bill (Varian A)`   | `17179879510` | `/qr/T-4/bill`                | Rincian tagihan akumulatif meja dalam format Dine-In Ticket Receipt (side notch cutouts, tabel rincian tabular, flat rounded).                   |
| **12** | `6. Tagihan / Bill (Varian B)`   | `17179880228` | `/qr/T-4/bill`                | Varian alternatif tagihan meja dengan format Dine-In Ticket Receipt yang selaras.                                                                |
| **13** | `6b. Drawer Pilih Pembayaran`    | `17179879792` | `/qr/T-4/bill/drawer`         | Bottom sheet drawer pemilihan metode: QRIS, Kasir Tunai, EDC Kartu, E-Wallet.                                                                    |
| **14** | `6c. Drawer (State Terpilih)`    | `17179879943` | `/qr/T-4/bill/drawer`         | State visual aktif saat salah satu metode pembayaran diklik oleh pelanggan.                                                                      |
| **15** | `7. Bayar Mandiri (QRIS)`        | `17179879235` | `/qr/T-4/bayar`               | Layar bayar QRIS Standar Bank Indonesia dinamis dengan countdown batas kedaluwarsa.                                                              |
| **16** | `7.1. Bayar Tunai`               | `17179882949` | `/qr/T-4/bayar/cash`          | Tanda terima bayar kasir fisik berbentuk tiket thermal struk (side notch cutouts, barcode thermal kasir, dan scalloped wavy tear edge).          |
| **17** | `7.2. Bayar Kartu EDC`           | `17179881986` | `/qr/T-4/bayar/card`          | Permintaan mesin EDC keliling dengan pilihan bank (BCA, Mandiri, BRI, BNI).                                                                      |
| **18** | `7.3. Bayar E-Wallet`            | `17179882073` | `/qr/T-4/bayar/ewallet`       | Deep-link langsung ke aplikasi dompet digital (GoPay, OVO, Dana, ShopeePay).                                                                     |
| **19** | `7b. Berhasil Dibayar`           | `17179882820` | `/qr/T-4/bayar/success`       | Tanda bukti lunas berbentuk E-Struk digital (side notch cutouts, tabel rincian transaksi, tombol unduh struk PDF, dan scalloped wavy tear edge). |
| **20** | `7c. Gagal Membayar`             | `17179882847` | `/qr/T-4/bayar/failed`        | Penanganan tenang gagal bayar dengan maskot Cat Chef dompet kosong, opsi coba lagi, dan link alternatif.                                         |
| **21** | `7d. Menunggu Verifikasi QRIS`   | `17179882874` | `/qr/bayar/qris-waiting`      | State sinkronisasi tenang dengan maskot Cat Chef menatap jam pasir, timer halus, dan tombol cek status 36px.                                     |
| **22** | `8. Panggil Pelayan`             | `17179879357` | `/qr/T-4/panggil`             | Permintaan bantuan cepat 4 tombol sentuh: Refill Air, Alat Makan, Panggil Kasir/Bill.                                                            |
| **23** | `8b. Feedback Panggil Pelayan`   | `17179882915` | `/qr/T-4/panggil/feedback`    | Layar feedback panggilan waiter tenang dengan maskot Cat Chef membunyikan bel meja dan tombol ghost batalkan.                                    |

---

## 1.3 Diagram Alur Pengalaman Tamu (End-to-End User Journey)

```mermaid
flowchart TD
    Scan["Scan QR Fisik Meja T-4"] --> CheckSession{Sesi Aktif?}
    CheckSession -- "Tidak / Selesai" --> Expired["1d. State QR Expired\n(/qr/expired)"]
    Expired -. "Scan Meja Baru" .-> Scan

    CheckSession -- "Ya (Aktif)" --> Menu["1. Menu Utama\n(/qr/T-4/menu)"]

    Menu --> Detail["2. Detail Item\n(/menu/[slug])"]
    Detail --> Custom["3. Kustomisasi & Modifier\n(/custom sheet)"]
    Custom --> Cart["4. Keranjang Pesanan\n(/qr/T-4/cart)"]
    Cart -. "Item Dikosongkan" .-> CartEmpty["4b. Keranjang Kosong\n(/qr/cart/empty)"]
    CartEmpty -. "Jelajahi Menu" .-> Menu

    Cart -- "Stok Item Habis" --> SoldOut["4c. Sold-Out Guard\n(/cart/sold-out)"]
    SoldOut -. "Ganti/Hapus Item" .-> Cart

    Cart -- "Kirim Pesanan ke Dapur" --> Status["5. Status Pesanan\n(/qr/T-4/status)"]
    Status -- "Tambah Pesanan Baru" --> MenuActive["1c. Menu (Pesanan Aktif)"]
    MenuActive --> Cart

    Status -- "Minta Tagihan / Bayar" --> Bill["6. Tagihan / Bill\n(/qr/T-4/bill)"]
    Bill -- "Klik Pilih Pembayaran" --> Drawer["6b. Drawer Pembayaran\n(/bill/drawer)"]

    Drawer -- "QRIS Mandiri" --> QRIS["7. Bayar QRIS\n(/qr/T-4/bayar)"]
    Drawer -- "Tunai Kasir" --> Cash["7.1. Bayar Tunai\n(/bayar/cash)"]
    Drawer -- "Kartu EDC" --> EDC["7.2. Bayar Kartu EDC\n(/bayar/card)"]
    Drawer -- "E-Wallet Deep Link" --> EWallet["7.3. Bayar E-Wallet\n(/bayar/ewallet)"]

    QRIS --> QRISWait["7d. Menunggu Verifikasi QRIS\n(/bayar/qris-waiting)"]
    QRISWait --> PayCheck{Status Gateway}
    Cash --> PayCheck
    EDC --> PayCheck
    EWallet --> PayCheck

    PayCheck -- Lunas --> Success["7b. Berhasil Dibayar\n(/bayar/success)"]
    PayCheck -- Gagal / Timeout --> Failed["7c. Gagal Membayar\n(/bayar/failed)"]

    Failed -- Ganti Kanal --> Drawer
    Failed -- Bantuan Kasir --> WaiterCall["8. Panggil Pelayan\n(/qr/T-4/panggil)"]
    WaiterCall --> WaiterFeedback["8b. Feedback Panggil Waiter\n(/panggil/feedback)"]

    Menu -. Kapan Saja .-> WaiterCall
    Status -. Kapan Saja .-> WaiterCall
```

---

## 1.4 Tripartit Sinkronisasi Real-Time (QR ↔ KDS ↔ POS)

Interaksi di browser pelanggan tidak berdiri sendiri melainkan terhubung langsung ke mesin operasional restoran:

1. **QR Web Pelanggan $\rightarrow$ Kitchen & Bar KDS (`WebSocket / SSE`)**:
   - Saat pelanggan menekan tombol _Kirim Pesanan ke Dapur_ di Screen 4, tiket pesanan langsung muncul di layar KDS Dapur (`/kitchen`) dan KDS Bar (`/bar`).
   - Ketika koki menekan tiket menjadi _Sedang Dimasak_ atau _Siap Saji_, progress bar di Screen 5 (`/status`) pelanggan langsung ter-update secara otomatis tanpa reload halaman.
2. **QR Web Pelanggan $\rightarrow$ Kasir POS & Waiter Handheld**:
   - Tagihan meja terakumulasi secara otomatis di panel kasir POS (`/pos/tables`).
   - Permintaan dari Screen 8 (`/panggil`) memicu bunyi lonceng dan badge merah _Calling_ pada POS kasir dan smartwatch/handheld pelayan dengan nomor meja `T-4`.
3. **Pembayaran Lunas $\rightarrow$ Sinkronisasi POS**:
   - Begitu webhook QRIS / payment gateway menerima pembayaran berhasil, invoice langsung tercetak di printer thermal kasir, meja berubah status menjadi _Dirty / Siap Bersih_, dan browser pelanggan menampilkan Screen 7b (_Berhasil Dibayar_).

---

## 1.5 Lifecycle Sesi Meja & State Machine

```mermaid
stateDiagram-v2
    [*] --> Available: Meja Bersih
    Available --> Occupied: Tamu Scan QR & Buka Menu
    Occupied --> InKitchen: Tamu Kirim Pesanan 1 (KDS Memasak)
    InKitchen --> Occupied: Tambah Pesanan 2
    InKitchen --> Billed: Tamu Buka Tagihan & Drawer Bayar
    Occupied --> Billed: Tamu Minta Tagihan

    state Calling_Alert {
        [*] --> ServiceRequested: Tamu Klik Panggil Pelayan
        ServiceRequested --> WaiterAcknowledged: Waiter Tekan Respons
    }
    Occupied --> Calling_Alert
    InKitchen --> Calling_Alert
    Billed --> Calling_Alert
    Calling_Alert --> Occupied: Selesai Dibantu

    Billed --> Paid: Pembayaran Terverifikasi (Gateway/Kasir)
    Paid --> Dirty: Tamu Selesai Makan & Pulang
    Dirty --> Available: Meja Dibersihkan Pelayan
```

- **Aturan Sesi Aktif**:
  - Token meja bertahan selama **120 menit** sejak aktivitas terakhir tamu.
  - Jika tamu menutup browser dan membuka kembali QR dalam batas waktu sesi, keranjang dan status pesanan aktif langsung dipulihkan (_state persistence_ via `localStorage` + sinkronisasi server).

---

## 1.6 Mitigasi Edge Cases & Failure Recovery

1. **Sesi QR Kadaluarsa (`/qr/expired`)**:
   - Terjadi jika tamu memindai QR meja lama yang sudah di-_close bill_ oleh kasir atau sesi habis.
   - Tampilan: Layar ramah meminta tamu memindai ulang QR code di meja untuk memulai sesi pesanan baru.
2. **Item Menu Habis Terjual (Sold Out) Saat Masuk Keranjang**:
   - Jika koki dapur mengubah status hidangan menjadi _Habis_ di KDS saat tamu sedang menyusun pesanan di Screen 4:
   - Sistem memberikan _inline notification banner_ berwarna amber lembut `#FEF3C7`, menandai item yang habis, dan menonaktifkan tombol kirim pesanan sampai item dihapus dari keranjang.
3. **Koneksi Internet Terputus (Offline Resilience)**:
   - Browser menyimpan draft pesanan di memori lokal. Jika sinyal seluler drop, dock tombol menampilkan status _"Menghubungkan kembali..."_ dengan ikon retry. Transaksi tidak akan diduplikasi (_idempotency token_ pada order submit).
4. **Pembayaran QRIS Menggantung / Jaringan Bank Timeout**:
   - Pada Screen 7c, pelanggan diberi 3 jalan keluar yang jelas:
     1. Tombol _Coba Lagi_ (membuat QRIS baru dengan ID transaksi unik).
     2. Tombol _Pilih Metode Lain_ (membuka kembali drawer untuk memilih Tunai atau EDC).
     3. Tombol _Panggil Pelayan_ (pelayan akan datang membawa mesin EDC kartu portabel).

---

# BAGIAN 2: ATURAN & STANDAR OPERASIONAL (RULES)

## 2.1 Disiplin Tipografi: Standar SemiBold (Anti-Bold Policy)

> [!IMPORTANT]
> **ATURAN WAJIB BOBOT FONT (SEMI BOLD OVER BOLD)**
> DILARANG KERAS menggunakan font weight **`Bold`** (`fontWeight: 700`) untuk penulisan standar, judul kartu, section heading, navigation title, button label, nama menu, atau nominal harga.
>
> Penggunaan font `Bold` membuat tampilan antarmuka mobile terlihat padat, berat, dan cepat melelahkan mata (_visual ink heavy / visual fatigue_).
>
> **Aturan Pengganti Wajib**:
> Seluruh elemen hierarki kuat yang sebelumnya menggunakan `Bold` **WAJIB menggunakan `Semi Bold`** (`fontStyle: "SemiBold"` / `"Semi Bold"`, bobot setara 600).

### Matriks Penggunaan Bobot Tipografi

| Bobot Font                 | Nilai FigCraft   | Penggunaan Eksklusif                                                                                                                                            | Larangan Penggunaan                                               |
| -------------------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| **Regular**                | `Regular` (400)  | Teks paragraf, deskripsi rasa makanan, catatan kaki, label sekunder abu-abu, teks status bar iOS.                                                               | Dilarang untuk judul kartu atau label tombol CTA.                 |
| **Medium**                 | `Medium` (500)   | Kategori menu chip nonaktif, subtitle kartu, nama pelayan, label status order sedang diproses.                                                                  | Dilarang untuk tombol Primary CTA penuh.                          |
| **Semi Bold** _(STANDAR)_  | `SemiBold` (600) | **STANDAR UTAMA**: Judul screen, nama hidangan menu, nominal harga Rupiah, label tombol Primary CTA, nama outlet resto, badge status terpilih.                  | —                                                                 |
| **Bold** _(HANYA DARURAT)_ | `Bold` (700)     | **Pengecualian Sangat Ketat**: Hanya diizinkan pada alert bahaya kritis (P0 Warning), peringatan alergen mematikan, atau indikator status darurat meja calling. | Dilarang untuk elemen estetika umum, tombol CTA, dan judul biasa. |

### Dual-Font Family System

1. **`Inter` (Primary Interface Font)**:
   - Digunakan untuk 100% elemen teks bahasa antarmuka: judul hidangan, deskripsi bahan, navigasi, form input, dan tombol aksi.
2. **`Consolas` (Tabular Numbers & Operational Codes)**:
   - Digunakan untuk angka yang menuntut kesejajaran kolom (_tabular layout_): nominal harga (`Rp 183.000`), jam/waktu estimasi (`12:45`), nomor meja (`Meja T-4`), kode barcode kasir (`JAM-98213`), dan nomor struk transaksi.

---

## 2.2 Fav Border Styles (ID: `17179875895`) & Directional Gradients

Kanvas FigCraft JaMeja melarang keras garis outline kaku dan border solid hitam pekat (`#09090B`) yang menimbulkan efek "penjara kotak kaku".

```mermaid
flowchart TD
    subgraph StandardBorder ["Standar Default: Directional Gradient Border"]
        TopEdge["Tepi Atas (Stop 0%)\nOpacity 1.0 (100% Specular)"] --> Fade["Linear Vertikal [0.5, 0.0] -> [0.5, 1.0]"]
        Fade --> BottomEdge["Tepi Bawah (Stop 100%)\nOpacity 0.10 (10% Membaur Lembut)"]
    end
```

### 1. Standar Kartu & Panel Konten (Light Surface)

- **Tipe**: Stroke gradien linear vertikal ($1\text{px}$).
- **Koordinat**: `from: [0.5, 0.0]` ke `to: [0.5, 1.0]`.
- **Warna Stroke**:
  - Netral Standar: `#E4E4E7` (Top: `rgba(228, 228, 231, 1.0)` $\rightarrow$ Bottom: `rgba(228, 228, 231, 0.10)`).
  - Kartu Terpilih / Highlight Amber: `#F59E0B` (Top: `rgba(245, 158, 11, 1.0)` $\rightarrow$ Bottom: `rgba(245, 158, 11, 0.15)`).
  - Status Hijau Sukses: `#10B981` (Top: `rgba(16, 185, 129, 0.70)` $\rightarrow$ Bottom: `rgba(16, 185, 129, 0.15)`).

### 2. Standar Kontainer Gelap (`Header Dark Card`) vs `Header Simple White`

- **Kebijakan Header Dark Card (Eksklusif Screen Awal)**:
  - `Header Dark Card` ($112\text{px}$, box obsidian `#09090B`, pill `Meja T-04`, avatar restoran) **HANYA diizinkan pada layar awal**:
    1. `1. Menu Utama · /qr/T-4/menu` (`17179878779`)
    2. `1c. Menu Utama (Pesanan Aktif) · /qr/T-4/menu` (`17179881143`)
  - **Alasan**: Memberikan penegasan identitas meja (`Meja T-04`) dan brand resto saat tamu pertama kali mendarat di aplikasi.

- **Standar Header Simple White (100% Seluruh Layar Sekunder)**:
  - Seluruh sub-screen (Keranjang, Status Pesanan, Tagihan, Pembayaran QRIS/Tunai/EDC/E-Wallet, Detail Item, Panggil Pelayan, Notifikasi, Expired) **DILARANG memakai Header Dark Card atau Nav Row 3-item ber-pill**.
  - Seluruhnya wajib menggunakan **`Header Simple White`**:
    - **Container Frame**: Lebar $390\text{px}$, tinggi $92\text{px}$, `layout="vertical"`, padding `[0, 20, 10, 20]`, gap 6, `fills=None`, `strokes=None`.
    - **iOS Status Bar**: $350\times44\text{px}$, teks warna gelap `#09090B` (`9:41` SemiBold 14px, `Signal • Wifi • Bat` Regular 12px).
    - **Nav Row Simple**: $350\times36\text{px}$, `layout="horizontal"`, `mainAlign="spaceBetween"`, `crossAlign="center"`:
      - **Kiri**: `Btn Back` ($36\times36\text{px}$, `fills=None`, ikon vektor bare chevron `<` `20x20px`, stroke `#09090B`, `strokeWidth: 1.5`, tanpa kotak/lingkaran container).
      - **Tengah**: Judul screen (Inter SemiBold 16.5px `#09090B`, `align="center"`, `sizingH="hug"`).
      - **Kanan**: `Right Spacer` ($36\times36\text{px}` frame kosong transparan) untuk menjaga posisi judul tepat di tengah sumbu layar secara matematis tanpa pill table badge.

---

## 2.3 Standar Tombol & Ergonomi Sentuh (WCAG 2.2 AA)

1. **Target Sentuh & Ketinggian (WCAG 2.2 Criteria 2.5.8)**:
   - Seluruh tombol interaktif pada mobile web tamu **wajib memiliki tinggi $\ge 44\text{px}$** (standar tombol utama JaMeja adalah **$48\text{px}$**).
   - Elemen pendukung (stepper minus/plus, icon button) wajib memiliki area sentuh minimal $44\times44\text{px}$.
2. **Brand Amber Primary CTA (`Amber Button`)**:
   - **Penggunaan**: Tombol aksi utama di seluruh 18 screen (Kirim Pesanan, Bayar Sekarang, Tambah ke Keranjang, Panggil Pelayan).
   - **Fill**: Solid Amber Brand `#F59E0B` (atau gradient subtle `#F59E0B` ke `#D97706`).
   - **Border**: Directional border top specular `#FFFFFF` $0.20 \rightarrow 0.05$.
   - **Teks & Ikon**: Teks putih solid `#FFFFFF` atau obsidian `#09090B` dengan bobot **`SemiBold`**.
3. **Tactile Obsidian Button (Alternative Dark CTA)**:
   - **Fill**: Linear gradient diagonal `[0, 0]` ke `[1, 1]` dari `#525252` (Stop 0%) ke `#0A0A0A` (Stop 100%).
   - **Teks**: Putih solid `#FFFFFF` `SemiBold`.
4. **Aturan Sizing Tombol**:
   - **Full-Width Sticky CTA**: Wajib `sizingH: "fill"` di dalam auto-layout dock bawah dengan padding horizontal container $16\text{px}$.
   - **Inline Action Button**: Wajib `sizingH: "hug"` dengan padding asimetris `py-2.5 px-4` atau `py-3 px-5`. Dilarang menggunakan nilai lebar sembarang (seperti fixed `115px`).

---

## 2.4 Disiplin Grid 4px & Rumus Nested Corner Radius

### 1. Spacing Skala 4px

Semua margin, padding, dan gap di seluruh artboard wajib menggunakan kelipatan 4:
$$4, 8, 12, 16, 20, 24, 32, 40, 48\text{px}$$

- Dilarang keras angka ganjil/non-grid seperti `11px`, `13px`, `17px`, `21px`.

### 2. Densitas Padding Container

- **Tag / Badge / Chip**: `py-1 px-2.5` ($4\text{px} \times 10\text{px}$) atau `p-2` ($8\text{px}$).
- **Tombol & Input Form**: `py-3 px-4` ($12\text{px} \times 16\text{px}$).
- **Card Menu & Summary Box**: `p-4` ($16\text{px}$).
- **Outer Margin Screen**: Konsisten $16\text{px}$ di sisi kiri dan kanan viewport 390px.

### 3. Rumus Nested Corner Radius

Untuk menghasilkan keselarasan visual konsentris antara kontainer luar dan elemen di dalamnya:
$$R_{\text{inner}} = R_{\text{outer}} - \text{Padding}$$

- _Contoh Implementasi_:
  - Card luar radius $16\text{px}$ dengan padding $12\text{px}$ $\rightarrow$ Thumbnail gambar di dalamnya wajib ber-radius $16 - 12 = 4\text{px}$ (atau minimum $6\text{px}$).
  - Container radius $24\text{px}$ dengan padding $8\text{px}$ $\rightarrow$ Elemen anak wajib ber-radius $16\text{px}$.

---

## 2.5 Anti-AI Slop & Visual Restraint

Untuk menjaga reputasi produk restoran kelas profesional dan mencegah kesan UI hasil generasi AI template murahan:

1. **Dilarang Emoji di Judul & Tombol**:
   - ❌ _Jangan_: `Menu Lezat ✨`, `Pesanan Terkirim 🚀`, `Panggil Waiter 👋`.
   - ✅ _Gunakan_: `Menu Utama`, `Pesanan Diterima Dapur`, `Panggil Pelayan`.
2. **Dilarang Background Purple Glow & Cyberpunk Gradient**:
   - Gunakan palet tenang **Quiet Chrome**: dominan putih bersih `#FFFFFF`, abu-abu netral zinc `#F4F4F5`, kartu hitam obsidian `#09090B`, dan aksen amber fungsional `#F59E0B`.
3. **Copywriting yang Nyata & Membumi**:
   - Hindari jargon marketing klise (_seamless, supercharge, elevate, revolutionize_).
   - Gunakan instruksi operasional yang jelas bagi tamu: _"Pilih tingkat kepedasan sebelum memasukkan ke keranjang"_, _"Tunjukkan barcode ini ke kasir untuk membayar tunai"_.
4. **Anti-AI Slop pada Status Pill & Badge**:
   - Dilarang menempelkan pill kapsul lonjong (`cornerRadius: 999`) warna pastel mencolok (kuning mentega `#FEF3C7`, hijau toska `#D1FAE5`, pink `#FFE4E6`) secara berulang di atas judul layar.
   - Gunakan **Flat Subtle Monochrome Badge** (latar `#F4F4F5`, border 1px `#E4E4E7`, radius $6\text{px}$, teks graphite `#3F3F46` Title Case).
   - Pill kapsul warna-warni hanya diizinkan pada status alur masak dapur Screen 5 (`Sedang Dimasak`, `Siap Saji`, `Sudah Disajikan`) dan chip selector ukuran/modifier Screen 2 & 3.

---

## 2.6 FigCraft Engine Implementation Gotchas

Patuhi aturan teknis engine Rust FigCraft agar tidak memicu layout crash:

1. **Text Sizing di Card**: Seluruh teks judul hidangan, rincian bahan, dan deskripsi di dalam kontainer auto-layout **wajib diset `sizingH: "fill"`** agar otomatis membungkus (_text-wrapping_). Nilai `hug` hanya diizinkan untuk badge atau label tombol inline.
2. **Format Padding Native**: Nilai padding di engine FigCraft wajib berupa array 4-elemen `[top, right, bottom, left]` (contoh: `[16, 16, 16, 16]`). Memberikan integer tunggal akan ditolak oleh engine.
3. **SVG Circle Scaling**: Pecah lingkaran SVG menjadi 2 half-arcs menggunakan helper `circle_to_arcs(cx, cy, r)` untuk mencegah bug rendering titik kontrol nol pada engine CPU Rust.
4. **Vektor Stroke Fill**: Vektor ikon stroke selalu sertakan `fill: "none"` agar tidak tertutup poligon abu-abu default `#D9D9D9`.

---

# BAGIAN 3: DESIGN SYSTEM SPECIFICATION (DESIGN.MD)

## 3.1 Token Warna Primitif & Semantik

### 1. Primitive Palettes (Hex Code & RGB)

```
[Base Neutral Chrome]
#000000 -> Absolute Black
#09090B -> Zinc 950 (Header Dark Card, Primary Obsidian)
#18181B -> Zinc 900 (Secondary Dark Containers)
#27272A -> Zinc 800 (Card Borders in Dark Mode)
#52525B -> Zinc 600 (Dark Subtitles & Disabled)
#71717A -> Zinc 500 (Muted Text, Icon Grey)
#A1A1AA -> Zinc 400 (Placeholder Text)
#D4D4D8 -> Zinc 300 (Input Stroke Inactive)
#E4E4E7 -> Zinc 200 (Default Card Border Subtle)
#F4F4F5 -> Zinc 100 (Input Background, Tag Inactive)
#FAFAFA -> Zinc 50  (App Canvas Background)
#FFFFFF -> Pure White (Card Surfaces, Popovers)

[Brand Functional Accent - Amber]
#FFFBEB -> Amber 50  (Lightest Amber Tint)
#FEF3C7 -> Amber 100 (Badge Background, Occupied Table)
#FDE68A -> Amber 200 (Selected Border Glow)
#F59E0B -> Amber 500 (Primary Action Button, Star Rating)
#D97706 -> Amber 600 (Button Active / Pressed State)
#78350F -> Amber 900 (Dark Amber Text on Amber 100)

[Semantic States]
#ECFDF5 -> Emerald 50 (Success Container Background)
#10B981 -> Emerald 500 (Success Icon, Paid Badge)
#047857 -> Emerald 700 (Success Label Text)
#FFE4E6 -> Rose 100 (Calling Table, Urgent Alert)
#EF4444 -> Rose 500 (Destructive Button, Payment Failed)
#9F1239 -> Rose 800 (Calling Status Text)
```

### 2. Semantic Token Mapping

| Token Semantik              | Nilai Hex | Penggunaan di Antarmuka Mobile                                   |
| --------------------------- | --------- | ---------------------------------------------------------------- |
| `color-bg-canvas`           | `#FAFAFA` | Latar belakang seluruh halaman di balik kartu putih.             |
| `color-bg-surface`          | `#FFFFFF` | Latar belakang kartu hidangan, lembar konten, drawer modal.      |
| `color-bg-header-dark`      | `#09090B` | Latar kartu atas identitas meja, status bar iOS, hero image bar. |
| `color-bg-muted`            | `#F4F4F5` | Latar chip filter kategori nonaktif, field input catatan.        |
| `color-brand-primary`       | `#F59E0B` | Warna utama tombol CTA `Amber Button`, ikon terpilih.            |
| `color-brand-primary-hover` | `#D97706` | Status tombol ditekan (_active touch state_).                    |
| `color-brand-container`     | `#FEF3C7` | Latar badge promo diskon, highlight banner meja aktif.           |
| `color-text-primary`        | `#09090B` | Judul hidangan, nominal harga tagihan, judul drawer.             |
| `color-text-secondary`      | `#52525B` | Subtitle, rincian porsi makanan, info meja.                      |
| `color-text-muted`          | `#71717A` | Deskripsi menu, timestamp notifikasi, teks status bar.           |
| `color-text-inverse`        | `#FFFFFF` | Teks di atas header hitam dan tombol amber.                      |
| `color-border-subtle`       | `#E4E4E7` | Garis pembatas kartu standar (1px gradient).                     |
| `color-border-brand`        | `#F59E0B` | Garis kartu pesanan yang sedang dipilih.                         |

---

## 3.2 Skala Tipografi & Penerapan

Tabel acuan resmi tipografi JaMeja Mobile QR. Seluruh hierarki tegas menggunakan bobot **`SemiBold`**:

| Token Tipe   | Font Family | Size (px) | Weight / Style | Line Height | Letter Spacing | Penggunaan Utama                                     |
| ------------ | ----------- | :-------: | -------------- | ----------- | :------------: | ---------------------------------------------------- |
| `display-lg` | `Consolas`  | **19.0**  | `SemiBold`     | 24px        |       0%       | Total Grand Tagihan di Struk / Success Screen.       |
| `display-md` | `Consolas`  | **17.0**  | `SemiBold`     | 22px        |       0%       | Total Akumulasi di Floating Cart Dock.               |
| `title-lg`   | `Inter`     | **16.0**  | `SemiBold`     | 22px        |     -0.5%      | Judul Halaman Modal, Nama Menu di Detail Sheet.      |
| `title-md`   | `Inter`     | **15.0**  | `SemiBold`     | 20px        |       0%       | Label Tombol Primary CTA ($48\text{px}$).            |
| `title-sm`   | `Inter`     | **14.0**  | `SemiBold`     | 18px        |       0%       | Judul Hidangan di List Card Menu (`Butter Chicken`). |
| `body-md`    | `Inter`     | **13.0**  | `Regular`      | 18px        |       0%       | Deskripsi Bahan Makanan, Catatan Khusus.             |
| `body-sm`    | `Inter`     | **12.0**  | `Regular`      | 16px        |       0%       | Sub-rincian Pajak PB1 & Service Charge.              |
| `price-sm`   | `Consolas`  | **13.0**  | `SemiBold`     | 16px        |       0%       | Harga Hidangan per Baris (`Rp 48.000`).              |
| `caption`    | `Inter`     | **11.0**  | `Regular`      | 14px        |       0%       | Jam Status Bar iOS (`9:41`), Metadata Tanggal.       |
| `badge`      | `Inter`     | **10.0**  | `SemiBold`     | 12px        |      +1%       | Badge Diskon, Status Tag Meja (`T-4`).               |

---

## 3.3 Token Spacing, Padding, & Elevation

### 1. Spacing & Padding Tokens

- `spacing-xs`: **4px** (Jarak ikon ke teks badge, spacing antar tombol kecil).
- `spacing-sm`: **8px** (Gap antar tag chip, gap teks judul ke harga).
- `spacing-md`: **12px** (Gap antar baris daftar notifikasi, padding vertical tombol).
- `spacing-lg`: **16px** (Padding standar seluruh kartu konten, margin sisi screen).
- `spacing-xl`: **20px** (Padding horizontal status bar iOS, padding drawer).
- `spacing-2xl`: **24px** (Jarak antar section kategori hidangan).

### 2. Corner Radii Tokens

- `radius-sm`: **6px** (Checkbox, tag ukuran kecil).
- `radius-md`: **10px** (Tombol stepper kuantitas $- \ 1 \ +$, input box catatan).
- `radius-lg`: **14px** (Tombol Primary CTA $48\text{px}$, kartu item pesanan).
- `radius-xl`: **16px** (Kartu menu hidangan standar).
- `radius-2xl`: **24px** (Header Dark Card sudut bawah, Top Corners Drawer Modal).
- `radius-full`: **999px** (Pill kategori tab, floating notification badge).

### 3. Elevation & Backdrop

- `elevation-card`: Shadow sangat lembut `0px 2px 8px rgba(0, 0, 0, 0.04)`.
- `elevation-dock`: Shadow melayang untuk bottom bar `0px -4px 16px rgba(0, 0, 0, 0.08)`.
- `backdrop-modal`: Dimming overlay hitam `rgba(0, 0, 0, 0.60)` dengan blur backdrop halus.

---

## 3.4 Anatomi & Spesifikasi Komponen Reusable

### Komponen 1: `Header Dark Card` (Katalog Utama Only)

- **Peran**: Identitas outlet, nomor meja aktif, dan integrasi iOS status bar.
- **Kebijakan Penggunaan**: **HANYA DIGUNAKAN DI SCREEN 1 (`1. Menu Utama`) DAN SCREEN 1c (`1c. Menu Pesanan Aktif`)**. Dilarang keras digunakan pada sub-halaman transaksional.
- **Ukuran**: Lebar 390px, Tinggi variatif (120px–180px tergantung keberadaan search bar).
- **Fill**: Solid Zinc-950 `#09090B`.
- **Border Bawah**: Radius $24\text{px}$ dengan top specular stroke `rgba(255, 255, 255, 0.15)`.
- **Sub-elemen**:
  1. _iOS Status Bar_: Jam `9:41` (kiri), Ikon Sinyal + Wifi + Baterai (kanan).
  2. _Location Row_: Ikon pin resto, teks `"JaMeja Resto · Meja T-4"` (`SemiBold`), tombol notifikasi lonceng dengan dot amber.
  3. _Search + QR Input Box_: Kotak pencarian rounded 12px latar `#18181B` dengan ikon barcode scanner.

### Komponen 1b: `Header Simple White` (Standar Seluruh Layar Sekunder)

- **Peran**: Header minimalis, tenang, dan fokus konten untuk seluruh layar alur transaksi (Screen 2 sampai 8b).
- **Ukuran**: Lebar 390px, Tinggi tetap **92px** (iOS Status Bar 44px + Nav Row Simple 36px + padding bawah 12px).
- **Fill**: Putih bersih solid `#FFFFFF` atau transparan.
- **Sub-elemen**:
  1. _iOS Status Bar_: Standar iOS (44px) dengan teks hitam/zinc-900.
  2. _Nav Row Simple_:
     - Sisi Kiri: `Btn Back` unboxed chevron ($36\times36\text{px}$).
     - Tengah: Judul halaman eksplisit ($17\text{px}$–$18\text{px}$ `Inter Semi Bold` `#09090B`).
     - Sisi Kanan: Spacer simetris $36\text{px}$ (tanpa pill ganda/tiga yang sesak).

### Komponen 1c: `Unboxed Chevron Back Button` (ID Master: `17179883115`)

- **Peran**: Tombol kembali standar sistem yang konsisten di seluruh 19 sub-layar.
- **Ukuran Target Sentuh**: Fixed $36\times36\text{px}$ (WCAG Operable Touch Area).
- **Vektor Stroke**: Ikon chevron-left $14\text{px}$, stroke `$1.6\text{px}$`, warna solid zinc-900 `#18181B`.
- **Filosofi Visual**: _Unboxed_ — Tanpa background kotak pembungkus dan tanpa border lingkaran kaku (_anti-clutter_).

### Komponen 2: `Physical Ticket Receipt Container`

- **Peran**: Kontainer tanda terima, tagihan, dan bukti pembayaran yang mengadopsi metafora fisik tiket/struk kasir.
- **Ukuran**: Lebar $342\text{px}$ (pada layar maskot ber-padding 24px) atau $358\text{px}$ (pada layar standar ber-padding 16px). Sizing: `sizingH: fill`, `sizingV: hug`.
- **Permukaan & Border**: Putih `#FFFFFF` dengan _Fav Border Styles_ ($1\text{px}$ directional linear gradient $1.0 \rightarrow 0.10$).
- **Anatomi Tiket**:
  1. _Ticket Header_: Brand metadata, nomor order tagihan (`#JM-9021-T04`), dan nominal utama berbobot SemiBold.
  2. _Notch Divider Row_: Baris pemisah dengan dua lekukan setengah lingkaran (_side notch cutouts_ diameter $16\text{px}$) di kiri dan kanan, dihubungkan garis hairline $1\text{px}$ di tengah.
  3. _Ticket Body_: Tabel rincian menu / rincian biaya / metadata transaksi dengan format angka tabular.
  4. _Bottom Edge_:
     - **Flat Rounded ($16\text{px}$)**: Untuk tagihan aktif (Screen 4 & Screen 6).
     - **Scalloped Wavy Tear Edge**: Vektor gerigi sobekan kertas kasir termal presisi ($18$ lengkungan kurva berkedalaman $6\text{px}$) untuk tanda terima tunai (Screen 7.1) dan bukti lunas (Screen 7b).
  5. _Thermal Barcode_: Barcode vektor realistis dengan variasi ketebalan garis vertikal dan label monospace di bawahnya.

### Komponen 2: `Floating Cart Dock`

- **Peran**: Sticky bar di bawah layar katalog menu yang memandu tamu menyelesaikan order.
- **Ukuran**: Lebar 390px, Tinggi $72\text{px}$ (termasuk safe area bottom padding).
- **Fill**: Putih `#FFFFFF` dengan top border directional gradient dan shadow halus.
- **Layout**: Horizontal auto-layout, `spaceBetween`, `align: center`, padding `[12, 16, 12, 16]`.
- **Sub-elemen**:
  1. _Dock Left Summary_:
     - Badge jumlah item: `2 Item` latar `#FEF3C7` teks `#78350F` `SemiBold`.
     - Akumulasi harga: `Rp 96.000` (`Consolas` 17px `SemiBold` `#09090B`).
  2. _Amber Button (CTA)_:
     - Tinggi $48\text{px}$, padding `[0, 20, 0, 20]`, radius $14\text{px}$.
     - Fill `#F59E0B`, teks `"Lihat Keranjang"` putih `#FFFFFF` `SemiBold`.

### Komponen 3: `Card Butter Chicken (Food Menu Card)`

- **Peran**: Item kartu menu hidangan pada grid/list katalog.
- **Ukuran**: `sizingH: "fill"`, tinggi $104\text{px}$, radius $16\text{px}$.
- **Fill**: `#FFFFFF`, Stroke directional gradient `#E4E4E7` $1\text{px}$.
- **Layout**: Horizontal auto-layout, gap $12\text{px}$, padding $12\text{px}$.
- **Sub-elemen**:
  1. _Dish Thumbnail_: Ukuran fixed $80\times80\text{px}$, radius $10\text{px}$, foto makanan resolusi tinggi.
  2. _Text Info Stack (`sizingH: "fill"`)_:
     - Nama hidangan: `"Butter Chicken Masala"` (`Inter` 14px `SemiBold` `#09090B`).
     - Deskripsi snippet: `"Ayam tandoori kuah kari mentega..."` (`Inter` 12px `Regular` `#71717A`).
     - Harga: `"Rp 48.000"` (`Consolas` 13px `SemiBold` `#F59E0B`).
  3. _Add Action_: Tombol bulat $+ \ 40\times40\text{px}$ atau stepper counter.

### Komponen 4: `Payment Drawer Container (Screen 6b / 6c)`

- **Peran**: Lembar penarik dari bawah (_bottom drawer sheet_) untuk memilih kanal bayar.
- **Ukuran**: Lebar 390px, Radius sudut atas `[24, 24, 0, 0]`, Fill `#FFFFFF`.
- **Sub-elemen**:
  1. _Handle Wrap_: Batang pegangan oval abu-abu $36\times4\text{px}$ latar `#D4D4D8`.
  2. _Drawer Header_: Teks `"Pilih Metode Pembayaran"` (`SemiBold` 16px) + tombol silang $\times$.
  3. _Payment Rows List_:
     - Opsi 1: `QRIS Mandiri (Instan GoPay, OVO, BCA Mobile)`.
     - Opsi 2: `Kartu Debit / Kredit (Bawa Mesin EDC ke Meja)`.
     - Opsi 3: `Tunai ke Kasir (Dapatkan Kode Barcode)`.
  4. _CTA Lanjutkan_: Tombol Amber $48\text{px}$ bertuliskan `"Konfirmasi Metode - Rp 183.000"`.

---

## 3.5 Analisis Mendalam Setiap UI (18 Artboard Kanvas)

Berikut adalah audit teknis, analisis anatomi, hierarki layer, data nyata, serta evaluasi ergonomi dari **ke-18 artboard antarmuka mobile** yang ada pada kanvas FigCraft:

---

### Screen 1: `1. Menu Utama` (ID: `17179878779`)

- **Rute URL**: `/qr/T-4/menu`
- **Peran & Skenario Pengguna**: Landing screen utama saat pelanggan memindai QR fisik di Meja T-4. Bertujuan memudahkan eksplorasi makanan, promo aktif, dan melihat pesanan yang sedang dipilih.
- **Struktur Layout & Dimensi**:
  - Artboard: $390 \times 844\text{px}$ (Fixed).
  - 3 Blok Utama:
    1. `Header Dark Card`: $390 \times 157\text{px}$, vertical layout, padding `[0, 20, 20, 20]`, gap $12\text{px}$, fill `#09090B`, bottom corner radius $24\text{px}$.
    2. `Menu Content`: $390 \times 749.4\text{px}$, scrollable vertical layout, padding `[16, 16, 100, 16]`, gap $16\text{px}$.
    3. `Floating Cart Dock`: $358 \times 58\text{px}$, fixed floating horizontal bar, padding `[8, 12, 8, 12]`, corner radius $16\text{px}$.
- **Anatomi UI & Hierarki Layer**:
  - `Header Dark Card` $\rightarrow$ `iOS Status Bar` (Jam `9:41`, ikon sinyal, wifi, baterai) $\rightarrow$ `Location Row` (`Loc Left` pin resto, `Utilities` icon notifikasi) $\rightarrow$ `Search + Qr` (`Search Bar` field input, `QRScan` shortcut).
  - `Menu Content` $\rightarrow$ `Limited Discount Container` (`Limited Discount Banner` diskon 20%, `Dots Carousel`) $\rightarrow$ `Cat Head` (Judul _"Kategori Hidangan"_, link _"Lihat Semua"_) $\rightarrow$ `Cat Tiles Row` (5 tiles: Minuman, Makanan, Camilan, Roti, Lainnya) $\rightarrow$ `Pop Head` (_"Menu Populer"_) $\rightarrow$ List Card: `Card Butter Chicken`, `Card Garlic Naan`.
  - `Floating Cart Dock` $\rightarrow$ `Dock Left` (Ikon `shopping-bag`, total tagihan) $\rightarrow$ `Amber Button` (Tombol _"Lihat Cart"_).
- **Tipografi & Microcopy**:
  - Title Menu: `Inter` 14px `SemiBold` `#09090B`.
  - Harga: `Consolas` 13px `SemiBold` `#F59E0B`.
  - Status Bar: `Inter` 11px `Regular`.
  - Tombol CTA: `Inter` 15px `SemiBold` `#FFFFFF`.
- **Evaluasi Ergonomi & Audit Polish**:
  - Dock keranjang melayang memiliki jarak $16\text{px}$ dari bawah layar, tepat di dalam jangkauan satu jempol (_thumb zone_).
  - _Catatan Polish_: Pastikan teks nama menu pada `Card Butter Chicken` diset `SemiBold`, bukan `Bold`.

---

### Screen 2: `1b. Notification Center` (ID: `17179880847`)

- **Rute URL**: `/qr/T-4/notifications`
- **Peran & Skenario Pengguna**: Menampilkan linimasa notifikasi terkait pesanan meja, tanggapan panggilan pelayan, dan penawaran diskon restoran yang berlaku.
- **Struktur Layout & Dimensi**:
  - Artboard: $390 \times 844\text{px}$.
  - 2 Blok Utama:
    1. `Header Area`: $390 \times 97\text{px}$, vertical layout, background `#FFFFFF`, border-bottom hairline `#E4E4E7`.
    2. `Notification List`: $390 \times 732\text{px}$, scrollable vertical layout, padding `[4, 16, 32, 16]`.
- **Anatomi UI & Hierarki Layer**:
  - `Header Area` $\rightarrow$ `iOS Status Bar` $\rightarrow$ `Nav Bar` (`Btn Back` panah kiri, Judul teks _"Notifikasi"_, `Spacer`).
  - `Notification List` $\rightarrow$ 6 baris notifikasi bergantian dipisahkan `Hairline Divider`:
    - `Notification Item - Pesanan`: Avatar icon masakan, judul _"Pesanan Masuk Dapur"_, timestamp _"2 mnt lalu"_, dot unread hijau.
    - `Notification Item - Layanan Meja`: Avatar lonceng, teks _"Pelayan menuju Meja T-4"_, timestamp _"5 mnt lalu"_.
    - `Notification Item - Promo Resto`: Avatar diskon amber, teks _"Diskon Happy Hour 15% Aktif"_.
    - `Notification Item - Tagihan`: Avatar struk, teks _"Tagihan Meja Telah Dicetak"_.
- **Tipografi & Microcopy**:
  - Judul Nav: `Inter` 16px `SemiBold`.
  - Judul Notifikasi: `Inter` 13.5px `SemiBold` `#09090B`.
  - Isi Notifikasi: `Inter` 12px `Regular` `#52525B`.
  - Waktu/Timestamp: `Inter` 11px `Regular` `#71717A`.
- **Evaluasi Ergonomi & Audit Polish**:
  - Baris notifikasi memiliki tinggi sentuh $64\text{px}$ dengan padding vertical $12\text{px}$, sangat nyaman untuk scrolling cepat.

---

### Screen 3: `1c. Menu Utama (Pesanan Aktif)` (ID: `17179881143`)

- **Rute URL**: `/qr/T-4/menu` (State: Meja Sedang Ada Pesanan Berjalan)
- **Peran & Skenario Pengguna**: Menampilkan katalog menu saat meja T-4 sudah memesan putaran pertama. Banner dapur aktif muncul di atas katalog dan dock bawah berganti menjadi pelacak live dapur.
- **Struktur Layout & Dimensi**:
  - Artboard: $390 \times 844\text{px}$.
  - 3 Blok Utama:
    1. `Dark Header Card`: $390 \times 159\text{px}$, padding `[0, 16, 20, 16]`.
    2. `Body Content`: $390 \times 685\text{px}$, padding `[16, 16, 110, 16]`.
    3. `Active Order Tracker Dock`: $358 \times 62\text{px}$, floating dock bawah.
- **Anatomi UI & Hierarki Layer**:
  - `Body Content` $\rightarrow$ `Kitchen Status Banner`: Container amber lembut `#FEF3C7` border directional `#F59E0B`, avatar koki `Cat Chef Avatar`, teks _"Pesanan #042 Sedang Dimasak · Estimasi 10 Menit"_.
  - Di bawah banner: `Cat Head`, `Cat Tiles Row`, `Pop Head`, dan list kartu hidangan untuk pesanan tambahan (_round 2 ordering_).
  - `Active Order Tracker Dock` $\rightarrow$ `Dock Status Left` (Ikon jam pasir berputar, teks status) $\rightarrow$ `Amber Button` (Tombol _"Lacak Dapur"_ dengan icon clock).
- **Tipografi & Microcopy**:
  - Banner Teks: `Inter` 13px `SemiBold` `#78350F`.
  - Tombol Lacak: `Inter` 14px `SemiBold` `#FFFFFF`.
- **Evaluasi Ergonomi & Audit Polish**:
  - Mengurangi kecemasan tamu (_customer anxiety_) karena status masak selalu terpampang saat mereka menambah pesanan lain.

---

### Screen 4: `2. Detail Item` (ID: `17179878885`)

- **Rute URL**: `/qr/T-4/menu/butter-chicken`
- **Peran & Skenario Pengguna**: Halaman penjelasan mendalam satu menu. Tamu melihat foto piring hidangan, membaca cerita rasa autentik, memilih porsi, dan memasukkan ke keranjang.
- **Struktur Layout & Dimensi**:
  - Artboard: $390 \times 844\text{px}$.
  - 4 Blok Utama:
    1. `Hero Dark Header`: $390 \times 320\text{px}$, latar hitam `#09090B` dengan status bar dan nav bar.
    2. `Food Dish Plate`: Floating container $210 \times 210\text{px}$ di tengah batas kartu hitam dan putih.
    3. `White Content Sheet`: $390 \times 534\text{px}$, latar putih `#FFFFFF`, top corner radius $24\text{px}$, padding `[120, 20, 90, 20]`.
    4. `Bottom Action Dock`: $358 \times 58\text{px}$, sticky bar di bawah.
- **Anatomi UI & Hierarki Layer**:
  - `Hero Dark Header` $\rightarrow$ `Nav Row` (`Btn Back`, judul _"Details"_, `Btn More` bookmark/share).
  - `Food Dish Plate` $\rightarrow$ Piring lingkaran dengan bayangan radial lembut di atas latar putih.
  - `White Content Sheet` $\rightarrow$ Judul _"About the food"_ $\rightarrow$ Deskripsi panjang: _"Ayam panggang tandoori lembut dalam kuah kari tomat mentega gurih legit berempah khas JaMeja..."_ $\rightarrow$ `Size Box` (`Size Pills`: Pilihan Porsi _Reguler_ vs _Jumbo_).
  - `Bottom Action Dock` $\rightarrow$ `Price Stack` (Label _"Harga"_, nominal `Rp 48.000` `Consolas` 17px) $\rightarrow$ `Amber Button` (Tombol _"Tambah Pesanan"_ dengan icon shopping-cart).
- **Tipografi & Microcopy**:
  - Deskripsi: `Inter` 13px `Regular` `#52525B`, line-height 20px.
  - Label Porsi: `Inter` 12px `SemiBold`.
  - Harga: `Consolas` 17px `SemiBold` `#09090B`.
- **Evaluasi Ergonomi & Audit Polish**:
  - Padding atas sheet $120\text{px}$ memberi ruang bernapas (_white space_) bagi piring floating plate agar tidak menabrak teks deskripsi.

---

### Screen 5: `3. Kustomisasi & Modifier` (ID: `17179878943`)

- **Rute URL**: `/qr/T-4/custom`
- **Peran & Skenario Pengguna**: Bottom sheet kustomisasi pelengkap menu (tingkat kepedasan, ekstra topping, dan rekomendasi minuman pendamping).
- **Struktur Layout & Dimensi**:
  - Artboard: $390 \times 844\text{px}$.
  - 3 Blok Utama:
    1. `Custom Orders Sheet`: $390 \times 780\text{px}$, top corner radius $24\text{px}$, padding `[10, 20, 20, 20]`, gap $14\text{px}$.
    2. `Peeking Food Plate`: Gambar piring mengintip di sudut kanan atas sheet ($200 \times 200\text{px}$).
    3. `Sheet Action Dock`: $358 \times 58\text{px}$, dock harga akumulatif item.
- **Anatomi UI & Hierarki Layer**:
  - `Grab Center` $\rightarrow$ `Grab Pill` batang oval drawer $36 \times 4\text{px}$.
  - `Sub Title Stack` $\rightarrow$ Label _"Select topping for"_ $\rightarrow$ Nama menu _"Butter Chicken Masala"_ (`SemiBold` 16px).
  - `Toppings Stack` $\rightarrow$ 5 pill opsi dengan checkbox: _Mentega Kari Gurih (+5k)_, _Keju Melt Panas (+8k)_, _Ekstra Tandoori 3pcs (+16k)_, _Krim Kental Asli (+4k)_, _Roti Canai Garing (+10k)_.
  - Section Minuman: Judul _"Optional drinks"_ $\rightarrow$ `Drinks Chips Row` (Chip horizontal: _Mango Lassi · +22k_, _Masala Chai · +16k_, _Es Teh · +10k_).
  - `Sheet Action Dock` $\rightarrow$ `Price Stack` (_"Total Item"_, `Rp 64.000`) $\rightarrow$ `Amber Button` (_"Simpan Kustomisasi"_).
- **Tipografi & Microcopy**:
  - Pill Topping: `Inter` 13px `Medium` `#09090B`.
  - Extra Price: `Consolas` 12px `SemiBold` `#F59E0B`.
- **Evaluasi Ergonomi & Audit Polish**:
  - Seluruh baris topping memiliki tinggi sentuh $44\text{px}$, memudahkan pemilihan dengan jari telunjuk atau jempol.

---

### Screen 6: `4. Keranjang Pesanan` (ID: `17179879005`)

- **Rute URL**: `/qr/T-4/cart`
- **Peran & Skenario Pengguna**: Tempat meninjau seluruh pesanan sebelum dikirim ke dapur. Tamu dapat mengubah jumlah item, memasukkan kode voucher, dan memeriksa estimasi total biaya.
- **Struktur Layout & Dimensi**:
  - Artboard: $390 \times 844\text{px}$.
  - 3 Blok Utama:
    1. `Header Dark Card`: $390 \times 112\text{px}$, padding `[0, 20, 20, 20]`.
    2. `Cart Content`: $390 \times 639\text{px}$, scrollable vertical layout, padding `[14, 16, 96, 16]`, gap $14\text{px}$.
    3. `Cart Bottom Dock`: $358 \times 62\text{px}$, dock konfirmasi pesanan.
- **Anatomi UI & Hierarki Layer**:
  - `Header Dark Card` $\rightarrow$ `Nav Row` (`Btn Back`, judul _"Keranjang Pesanan"_, `Table Badge` Meja T-4).
  - `Cart Content` $\rightarrow$ `Summary Header` (Teks _"3 Hidangan Dipilih"_, `Clear Btn` _"Kosongkan"_) $\rightarrow$ 3 Cart Items (`Cart Item 1`, `Cart Item 2`, `Cart Item 3` lengkap dengan foto thumbnail, nama item, modifier, dan stepper $- \ 1 \ +$) $\rightarrow$ `Voucher Bar` (Field kode kupon + tombol _"Pakai"_) $\rightarrow$ `Breakdown Card`:
    - _Subtotal (4 Item)_: `Rp 148.000`
    - _Diskon Promo JaMeja_: `- Rp 15.000` (Emerald Green `#10B981`)
    - _PB1 Resto (10%)_: `Rp 19.150`
    - _Service Charge (5%)_: `Rp 10.000`
  - `Cart Bottom Dock` $\rightarrow$ `Price Stack` (_"Total Tagihan"_, `Rp 162.150`) $\rightarrow$ `Amber Button` (_"Lanjut Pembayaran"_ atau _"Kirim ke Dapur"_).
- **Tipografi & Microcopy**:
  - Stepper Angka: `Consolas` 14px `SemiBold`.
  - Total Nominal: `Consolas` 17px `SemiBold` `#09090B`.
- **Evaluasi Ergonomi & Audit Polish**:
  - Tombol stepper minus/plus didesain dengan ukuran sentuh $36\times36\text{px}$ dengan padding luar memadai agar tidak salah tekan.

---

### Screen 7 & 8: `6. Tagihan / Bill` (ID: `17179879510` & ID: `17179880228`)

- **Rute URL**: `/qr/T-4/bill`
- **Peran & Skenario Pengguna**: Lembar rincian tagihan akumulatif meja (mencakup putaran 1 dan pesanan tambahan). Menampilkan breakdown pajak resmi serta pemicu drawer pembayaran.
- **Struktur Layout & Dimensi**:
  - Artboard: $390 \times 844\text{px}$.
  - 3 Blok Utama:
    1. `Header Dark Card`: $390 \times 143\text{px}$, padding `[0, 20, 51, 20]`.
    2. `Bill Content`: $390 \times 598\text{px}$, padding `[12, 16, 96, 16]`, gap $12\text{px}$.
    3. `Bill Bottom Dock`: $358 \times 62\text{px}$, padding `[8, 14, 8, 14]`.
- **Anatomi UI & Hierarki Layer**:
  - `Bill Content` $\rightarrow$ `Status Badge` (Badge oranye _"Belum Dibayar"_) $\rightarrow$ `Bill Card`:
    - Header struk: No. Meja T-04, Waktu cetak bill sementara.
    - Baris item: `2x Butter Chicken Masala`, `2x Garlic Butter Naan`, `1x Mango Lassi Dingin`.
    - Garis putus-putus (`Hairline H`).
    - Kalkulasi finansial: Subtotal, Diskon, PB1 10%, Service 5%, Pembulatan.
    - Baris Total Akhir: `Rp 183.000` (`Consolas` 19px `SemiBold`).
  - `Pilih Metode Pembayaran Button` $\rightarrow$ Tombol kartu interaktif dengan ikon dompet dan panah chevron kanan.
  - `Bill Bottom Dock` $\rightarrow$ Tombol Amber _"Bayar"_ $48\text{px}$.
- **Tipografi & Microcopy**:
  - Item Struk: `Inter` 13px `Regular` `#52525B`.
  - Total Row: `Consolas` 19px `SemiBold` `#09090B`.
- **Evaluasi Ergonomi & Audit Polish**:
  - Format struk digital yang rapi meniru struk fisik thermal memudahkan tamu memverifikasi rincian pesanan mereka sebelum melunasi.

---

### Screen 9 & 10: `6b & 6c. Drawer Pilih Pembayaran` (ID: `17179879792` & `17179879943`)

- **Rute URL**: `/qr/T-4/bill/drawer` (State Default & State Terpilih)
- **Peran & Skenario Pengguna**: Modal lembar bawah (_bottom sheet_) tempat pelanggan memilih apakah ingin membayar langsung via QRIS/E-Wallet, meminta mesin EDC keliling, atau membayar tunai ke kasir.
- **Struktur Layout & Dimensi**:
  - Artboard: $390 \times 844\text{px}$.
  - 3 Blok Utama:
    1. `Screen 6 Underlay`: Latar belakang screen tagihan yang dipasifkan.
    2. `Backdrop Overlay`: Dimming hitam pekat 60% opacity `rgba(0, 0, 0, 0.60)`.
    3. `Payment Drawer Container`: $390 \times 524\text{px}$, top corner radius $24\text{px}$, padding `[12, 16, 28, 16]`.
- **Anatomi UI & Hierarki Layer**:
  - `Handle Wrap` $\rightarrow$ `Handle Pill` $36 \times 4\text{px}$.
  - `Drawer Header` $\rightarrow$ Judul _"Pilih Metode Pembayaran"_ (`SemiBold` 16px), tombol silang $\times$.
  - `Payment Rows List` $\rightarrow$ 5 baris pilihan metode:
    - `Row 1 QRIS`: Ikon QRIS, label _"QRIS Mandiri (Instan GoPay, OVO, BCA)"_, radio pill.
    - `Row 2 Visa` & `Row 3 Mastercard`: Ikon kartu kredit, label _"Kartu Debit / Kredit (Mesin EDC)"_.
    - `Row 4 E-Wallet`: Ikon dompet, label _"E-Wallet Direct Deep Link"_.
    - `Row 5 Tunai Kasir`: Ikon uang tunai, label _"Bayar Tunai di Kasir Depan"_.
  - `CTA Lanjutkan` $\rightarrow$ Tombol Amber penuh $48\text{px}$ _"Lanjutkan Pembayaran"_.
- **Perbedaan State 6b vs 6c**:
  - Pada **6b (Default)**: Seluruh baris netral border abu-abu `#E4E4E7`.
  - Pada **6c (Selected)**: Baris QRIS memiliki background `#FFFBEB`, border amber `#F59E0B`, dan radio button tercentang aktif.
- **Tipografi & Microcopy**:
  - Nama Metode: `Inter` 14px `SemiBold` `#09090B`.
  - Subtitle Metode: `Inter` 11.5px `Regular` `#71717A`.
- **Evaluasi Ergonomi & Audit Polish**:
  - Drawer memenuhi 62% tinggi layar HP, menjaga tombol konfirmasi tetap berada tepat di zona jempol bawah tanpa mengharuskan tamu meregangkan tangan.

---

### Screen 11: `7. Bayar Mandiri (QRIS)` (ID: `17179879235`)

- **Rute URL**: `/qr/T-4/bayar`
- **Peran & Skenario Pengguna**: Layar pembayaran mandiri paling populer. Menampilkan kode QRIS dinamis yang siap dipindai oleh aplikasi m-Banking atau dompet digital tamu.
- **Struktur Layout & Dimensi**:
  - Artboard: $390 \times 844\text{px}$.
  - 3 Blok Utama:
    1. `Header Dark Card`: $390 \times 170\text{px}$, padding `[0, 20, 16, 20]`, memuat total tagihan dan timer countdown.
    2. `Pay Content`: $390 \times 539\text{px}$, padding `[14, 16, 96, 16]`, gap $12\text{px}$.
    3. `Pay Bottom Dock`: $358 \times 62\text{px}$, dock konfirmasi status.
- **Anatomi UI & Hierarki Layer**:
  - `Header Dark Card` $\rightarrow$ `Nav Row` (`Btn Back`, judul _"Pembayaran Mandiri"_, `Timer Pill` sisa waktu `14:59` font monospace) $\rightarrow$ `Amt Box` (_"Total Tagihan Meja T-04"_, nominal `Rp 183.000` `Consolas` 19px `SemiBold`).
  - `Pay Content` $\rightarrow$ `QRIS Card`:
    - Logo resmi QRIS Nasional (Merah/Abu-abu).
    - Teks NMID: `ID10200392019 · JaMeja Resto`.
    - `QR Code Graphic`: Matriks QR code resolusi tajam $220 \times 220\text{px}$ di atas latar putih bersih.
    - Teks supported banks: _"BCA • Mandiri • GoPay • OVO • ShopeePay • Dana"_.
  - `Instructions Box` $\rightarrow$ Langkah 1-2-3 panduan bayar QRIS.
  - `Pay Bottom Dock` $\rightarrow$ `Pay Status Info` (Ikon check-circle) $\rightarrow$ `Amber Button` (_"Cek Status"_).
- **Tipografi & Microcopy**:
  - Countdown Timer: `Consolas` 12px `SemiBold` `#F59E0B`.
  - NMID Text: `Consolas` 11px `Regular` `#71717A`.
- **Evaluasi Ergonomi & Audit Polish**:
  - Kontras QR code terhadap latar belakang kartu putih adalah rasio maksimal $\ge 15:1$, menjamin kamera HP tamu dapat membaca kode seketika meskipun kecerahan layar rendah.

---

### Screen 12: `7b. Berhasil Dibayar` (ID: `17179880940`)

- **Rute URL**: `/qr/T-4/bayar/success`
- **Peran & Skenario Pengguna**: Layar konfirmasi transaksi lunas. Tamu merasa tenang karena pembayaran terverifikasi sistem dan dapat mengunduh bukti e-struk PDF.
- **Struktur Layout & Dimensi**:
  - Artboard: $390 \times 844\text{px}$, latar putih kanvas bersih.
  - 3 Blok Utama:
    1. `Top Nav Box`: $342 \times 84\text{px}$ dengan tombol close $\times$.
    2. `Center Body`: $342 \times 359\text{px}$, vertical layout, center-aligned, gap $24\text{px}$.
    3. `Action Box`: $342 \times 76\text{px}$, sticky buttons di bawah.
- **Anatomi UI & Hierarki Layer**:
  - `Center Body` $\rightarrow$ `Success Badge`: Lingkaran hijau emerald `#ECFDF5` diameter 72px dengan centang `#10B981`.
  - `Title Stack` $\rightarrow$ Judul _"Pembayaran Berhasil!"_ (`SemiBold` 18px), nominal `Rp 183.000` (`Consolas` 22px), subtitle _"Meja T-04 · QRIS BCA"_.
  - `Meta Rows` $\rightarrow$ Rincian transaksi:
    - _No. Pesanan_: `INV-20261106-042` (`Consolas`)
    - _Waktu Bayar_: `06 Nov 2026, 13:42 WIB`
    - _Status_: Badge hijau `LUNAS`
  - `Action Box` $\rightarrow$ `Amber Button` (_"Lihat Status Pesanan"_ dengan icon chef-hat) $\rightarrow$ Link teks _"Unduh E-Struk / Bukti Bayar"_.
- **Tipografi & Microcopy**:
  - Headline: `Inter` 18px `SemiBold` `#09090B`.
  - Nomor Invoice: `Consolas` 12px `Regular` `#52525B`.
- **Evaluasi Ergonomi & Audit Polish**:
  - Visual feedback yang sangat jelas (ikon hijau kontras tinggi WCAG AA) memberikan ketenangan instan bagi tamu bahwa uang mereka telah masuk ke resto.

---

### Screen 13: `7c. Gagal Membayar` (ID: `17179880986`)

- **Rute URL**: `/qr/T-4/bayar/failed`
- **Peran & Skenario Pengguna**: Layar penanganan jika QRIS habis masa berlakunya (_timeout_), saldo tamu tidak cukup, atau jaringan bank error.
- **Struktur Layout & Dimensi**:
  - Artboard: $390 \times 844\text{px}$.
  - 3 Blok Utama:
    1. `Top Nav Box`: $342 \times 84\text{px}$.
    2. `Center Body`: $342 \times 381\text{px}$, gap $24\text{px}$.
    3. `Action Box`: $342 \times 127\text{px}$, berisi 3 tingkat aksi pemulihan.
- **Anatomi UI & Hierarki Layer**:
  - `Center Body` $\rightarrow$ `Failure Badge`: Lingkaran merah rose `#FFE4E6` dengan tanda silang `#EF4444`.
  - `Title Stack` $\rightarrow$ Judul _"Pembayaran Belum Berhasil"_, teks penenang: _"Waktu pembayaran QRIS telah habis. Saldo rekening Anda tidak terpotong."_
  - `Meta Rows` $\rightarrow$ Data No. Pesanan dan Meja T-04.
  - `Action Box` $\rightarrow$ 3 Tombol Pemulihan Terarah:
    1. `Amber Button`: Tombol utama _"Coba Bayar Lagi"_ (membuat QRIS baru).
    2. `Btn Ganti Metode`: Tombol outline _"Pilih Metode Lain"_ (kembali ke drawer).
    3. Link Bantuan: Teks _"Butuh bantuan? Panggil Pelayan"_.
- **Tipografi & Microcopy**:
  - Judul Alert: `Inter` 17px `SemiBold` `#09090B`.
  - Keterangan Saldo: `Inter` 12.5px `Regular` `#71717A`.
- **Evaluasi Ergonomi & Audit Polish**:
  - Menghindari kepanikan tamu dengan secara eksplisit menegaskan bahwa saldo mereka tidak terpotong (_trust & reassurance_).

---

### Screen 14: `5. Status Pesanan` (ID: `17179879093`)

- **Rute URL**: `/qr/T-4/status`
- **Peran & Skenario Pengguna**: Layar pelacakan langsung dapur. Tamu memantau apakah pesanan sudah diterima koki, sedang dimasak di atas kompor, atau siap diantar runner ke meja T-4.
- **Struktur Layout & Dimensi**:
  - Artboard: $390 \times 844\text{px}$.
  - 3 Blok Utama:
    1. `Header Dark Card`: $390 \times 212\text{px}$, padding `[0, 20, 20, 20]`, memuat kartu countdown ETA.
    2. `Status Content`: $390 \times 520.4\text{px}$, padding `[16, 16, 96, 16]`.
    3. `Status Bottom Dock`: $358 \times 62\text{px}$, padding `[8, 12, 8, 12]`, gap $10\text{px}$.
- **Anatomi UI & Hierarki Layer**:
  - `Header Dark Card` $\rightarrow$ `Nav Row` $\rightarrow$ `ETA Card` (Container abu-abu gelap, teks _"Estimasi Makanan Tiba"_, angka besar `12-15 Menit`, ilustrasi koki `Cat Chef Avatar Flipped`).
  - `Status Content` $\rightarrow$ `Timeline Card`:
    - Judul _"Progres Alur Dapur"_.
    - Stepper 3 Tahap: _Step 1: Diterima_ (Centang hijau) $\rightarrow$ _Step 2: Sedang Dimasak_ (Ikon wajan oranye aktif) $\rightarrow$ _Step 3: Siap Disajikan_ (Ikon centang abu-abu).
  - Section Menu: Judul _"Daftar Hidangan"_ $\rightarrow$ 3 baris item menu:
    - `Dish Butter Chicken Masala (x2)` $\rightarrow$ Status pill: _Sedang Dimasak_ (Amber).
    - `Dish Garlic Butter Naan (x1)` $\rightarrow$ Status pill: _Sedang Dimasak_ (Amber).
    - `Dish Mango Lassi Dingin (x1)` $\rightarrow$ Status pill: _Siap Disajikan_ (Hijau).
  - `Status Bottom Dock` $\rightarrow$ 2 Tombol Berdampingan:
    - `Btn Call Waiter`: Tombol outline putih latar transparan _"Panggil Pelayan"_.
    - `Amber Button`: Tombol penuh amber _"+ Tambah Menu"_.
- **Tipografi & Microcopy**:
  - Countdown Angka: `Consolas` 20px `SemiBold` `#FFFFFF`.
  - Status Pill: `Inter` 11px `SemiBold`.
- **Evaluasi Ergonomi & Audit Polish**:
  - Pelacakan per item hidangan (bukan hanya per order) memberikan kejelasan bila minuman sudah siap duluan sementara kari masih dimasak.

---

### Screen 15: `8. Panggil Pelayan` (ID: `17179879357`)

- **Rute URL**: `/qr/T-4/panggil`
- **Peran & Skenario Pengguna**: Layar permintaan bantuan cepat tanpa perlu melambaikan tangan atau berteriak di resto yang ramai.
- **Struktur Layout & Dimensi**:
  - Artboard: $390 \times 844\text{px}$.
  - 3 Blok Utama:
    1. `Header Dark Card`: $390 \times 112\text{px}$, padding `[0, 20, 20, 20]`.
    2. `Call Content`: $390 \times 571.4\text{px}$, padding `[14, 16, 96, 16]`, gap $14\text{px}$.
    3. `Call Bottom Dock`: $358 \times 62\text{px}$, dock kirim panggilan.
- **Anatomi UI & Hierarki Layer**:
  - `Call Content` $\rightarrow$ `Intro Box` (Judul _"Ada yang bisa kami bantu?"_, penjelasan singkat) $\rightarrow$ Judul section _"Pilih Keperluan Cepat"_:
    - `Grid Row 1`:
      - `Tile Cutlery`: Ikon sendok garpu, label _"Minta Alat Makan"_.
      - `Tile Water`: Ikon gelas air, label _"Refill Air Minum"_.
    - `Grid Row 2`:
      - `Tile Receipt`: Ikon struk, label _"Minta Cetak Bill"_.
      - `Tile Clean`: Ikon sapu/tissue, label _"Bersihkan Meja"_.
  - `Notes Box` $\rightarrow$ Label _"Catatan Tambahan (Opsional)"_, field input textarea _"Ketik pesan khusus untuk pelayan di sini..."_.
  - `Server Card` $\rightarrow$ `Server Avatar` foto pelayan, teks _"Pelayan Area Meja T-4: Mas Budi"_.
  - `Call Bottom Dock` $\rightarrow$ `Amber Button` (_"Panggil Pelayan Sekarang"_ dengan icon bell).
- **Tipografi & Microcopy**:
  - Tile Label: `Inter` 13px `SemiBold` `#09090B`.
  - Catatan Placeholder: `Inter` 12px `Regular` `#A1A1AA`.
- **Evaluasi Ergonomi & Audit Polish**:
  - Grid $2\times2$ tombol sentuh besar ($160 \times 74\text{px}$) memiliki target sentuh sangat luas yang ramah bagi pengguna lansia atau saat tangan sedang basah.

---

### Screen 16: `7.1. Bayar Tunai` (ID: `17179881858`)

- **Rute URL**: `/qr/T-4/bayar/cash`
- **Peran & Skenario Pengguna**: Layar bagi pelanggan yang memilih pembayaran konvensional menggunakan uang tunai (cash) di meja kasir depan.
- **Struktur Layout & Dimensi**:
  - Artboard: $390 \times 844\text{px}$.
  - 3 Blok Utama:
    1. `Header Dark Card`: $390 \times 116\text{px}$, padding `[0, 20, 16, 20]`.
    2. `Pay Content`: $390 \times 569\text{px}$, padding `[12, 16, 88, 16]`, gap $10\text{px}$.
    3. `Pay Bottom Dock`: $358 \times 62\text{px}$, padding `[8, 12, 8, 12]`, gap $10\text{px}$.
- **Anatomi UI & Hierarki Layer**:
  - `Header Dark Card` $\rightarrow$ `Nav Title` _"Bayar di Kasir"_, `Table Pill` Meja T-4.
  - `Pay Content` $\rightarrow$ `Barcode & Code Card`:
    - `Barcode Frame`: Grafis barcode 1D standar Code-128 yang dapat di-scan oleh optical barcode scanner kasir POS.
    - Nomor kode kasir: `JAM-T4-9821` (`Consolas` 16px `SemiBold`).
    - Metadata: Nomor Meja, Jumlah Pesanan (4 Item), Total Tagihan `Rp 183.000`.
  - `Steps Card` $\rightarrow$ Judul _"PANDUAN PEMBAYARAN KASIR"_ $\rightarrow$ 3 Langkah:
    - _Step 1_: Tunjukkan barcode ini ke staf kasir di meja depan.
    - _Step 2_: Bayar dengan uang pas atau uang pecahan.
    - _Step 3_: Ambil struk pembayaran resmi tercetak.
  - `Cash Notice Strip` $\rightarrow$ Banner informasi _"Kasir menerima pecahan uang tunai & menyediakan uang kembalian pas"_.
  - `Pay Bottom Dock` $\rightarrow$ 2 Tombol Berdampingan:
    - `Btn Saya di Kasir`: Tombol outline _"Saya di Kasir"_.
    - `Btn Panggil Waiter`: Tombol amber _"Panggil Waiter"_ jika tamu tidak ingin beranjak dari kursi.
- **Tipografi & Microcopy**:
  - Kode Barcode: `Consolas` 16px `SemiBold` tracking +2px.
  - Total Angka: `Consolas` 17px `SemiBold` `#09090B`.
- **Evaluasi Ergonomi & Audit Polish**:
  - Barcode diletakkan tepat di tengah atas kartu putih dengan kontras maksimal hitam-putih untuk memastikan pemindai optik kasir membacanya dalam kurang dari 1 detik.

---

### Screen 17: `7.2. Bayar Kartu EDC` (ID: `17179881986`)

- **Rute URL**: `/qr/T-4/bayar/card`
- **Peran & Skenario Pengguna**: Layar bagi pelanggan yang ingin membayar dengan kartu debit/kredit fisik di meja mereka menggunakan terminal EDC nirkabel (_wireless mobile EDC_).
- **Struktur Layout & Dimensi**:
  - Artboard: $390 \times 844\text{px}$.
  - 3 Blok Utama:
    1. `Header Dark Card`: $390 \times 106\text{px}$, padding `[0, 20, 16, 20]`.
    2. `Pay Content`: $390 \times 410.4\text{px}$, padding `[12, 16, 88, 16]`, gap $10\text{px}$.
    3. `Pay Bottom Dock`: $358 \times 62\text{px}$, dock konfirmasi EDC.
- **Anatomi UI & Hierarki Layer**:
  - `Pay Content` $\rightarrow$ `EDC Options Card`:
    - Judul _"PETUNJUK PEMBAYARAN"_.
    - `Service Info Box`: Kotak panduan bahwa pelayan JaMeja akan mendatangi meja T-4 membawa terminal EDC kartu nirkabel.
  - `Bill Breakdown Card` $\rightarrow$ Rincian tagihan:
    - _Subtotal Tagihan_: `Rp 183.000`
    - _Biaya Transaksi EDC_: `Rp 0 (Gratis / Ditanggung Resto)`
    - _Total Di-charge_: `Rp 183.000` (`Consolas` 17px `SemiBold`).
  - `Supported Cards Strip` $\rightarrow$ Label _"Menerima kartu debit, kredit & contactless"_ $\rightarrow$ Logo bank & prinsipal: BCA, Mandiri, BRI, BNI, Visa, Mastercard, JCB, GPN.
  - `Pay Bottom Dock` $\rightarrow$ `Dock Info Stack` (_"Total Pembayaran"_, `Rp 183.000`) $\rightarrow$ `Btn Minta Mesin EDC` (Tombol Amber _"Minta EDC ke Meja"_ dengan icon credit-card).
- **Tipografi & Microcopy**:
  - Info Bebas Biaya: `Inter` 12px `SemiBold` `#10B981`.
  - Total Nominal: `Consolas` 17px `SemiBold` `#09090B`.
- **Evaluasi Ergonomi & Audit Polish**:
  - Memberikan kejelasan di awal bahwa tidak ada biaya surcharge tambahan kartu kredit (_zero fee transparency_).

---

### Screen 18: `7.3. Bayar E-Wallet` (ID: `17179882073`)

- **Rute URL**: `/qr/T-4/bayar/ewallet`
- **Peran & Skenario Pengguna**: Layar pelunasan cepat menggunakan deep-link otomatis ke aplikasi dompet digital lokal (GoPay, OVO, DANA, ShopeePay) tanpa perlu scan kamera.
- **Struktur Layout & Dimensi**:
  - Artboard: $390 \times 844\text{px}$.
  - 3 Blok Utama:
    1. `Header Dark Card`: $390 \times 106\text{px}$, padding `[0, 20, 16, 20]`.
    2. `Pay Content`: $390 \times 584.4\text{px}$, padding `[12, 16, 88, 16]`, gap $10\text{px}$.
    3. `Pay Bottom Dock`: $358 \times 62\text{px}$, dock buka aplikasi dompet digital.
- **Anatomi UI & Hierarki Layer**:
  - `Amt Box` $\rightarrow$ Tagihan Meja T-04 `Rp 183.000`.
  - `E-Wallet Providers Card` $\rightarrow$ Judul _"PILIH APLIKASI E-WALLET"_ $\rightarrow$ 4 Opsi Penyedia:
    - `Wallet GoPay (Selected)`: Latar highlight `#FFFBEB`, border amber `#F59E0B`, logo GoPay, radio aktif.
    - `Wallet OVO`: Logo OVO ungu netral.
    - `Wallet DANA`: Logo DANA biru netral.
    - `Wallet ShopeePay`: Logo ShopeePay oranye netral.
  - `Verification & Breakdown Card` $\rightarrow$ `Auto-Sync Strip` (Informasi sinkronisasi otomatis status bayar) $\rightarrow$ Rincian: Subtotal 3 Menu `Rp 183.000`, Biaya Layanan `Rp 0`.
  - `Pay Bottom Dock` $\rightarrow$ `Btn Buka GoPay` (Tombol Amber penuh $48\text{px}$ _"Buka GoPay & Bayar"_ dengan icon arrow-right).
- **Tipografi & Microcopy**:
  - Nama Provider: `Inter` 14px `SemiBold` `#09090B`.
  - CTA Button: `Inter` 15px `SemiBold` `#FFFFFF`.
- **Evaluasi Ergonomi & Audit Polish**:
  - Tombol CTA secara dinamis mengganti label teks sesuai provider terpilih (_"Buka GoPay & Bayar"_, _"Buka OVO & Bayar"_), memberi kepastian mental bagi tamu sebelum dialihkan ke aplikasi dompet digital.

---

### Screen 19: `1d. State QR Expired` (ID: `17179882522`)

- **Rute URL**: `/qr/expired`
- **Peran & Skenario Pengguna**: Layar pembatasan akses ketika tamu memindai kembali QR meja yang sudah diselesaikan/ditutup oleh kasir, atau sesi meja telah berakhir setelah proses checkout selesai.
- **Struktur Layout & Dimensi**:
  - Artboard: $390 \times 844\text{px}$ (Koordinat: $x: -1745.0, y: 846.0$).
  - 3 Blok Utama:
    1. `Header Dark Card`: $390 \times 112\text{px}$, status bar + nav bar _"JaMeja Resto"_ + badge _"Meja T-04 (Selesai)"_.
    2. `Body Container`: $390 \times 652\text{px}$, padding `[24, 16, 20, 16]`, gap $16\text{px}$, `mainAlign: "center"`.
    3. `Dock Wrap`: $390 \times 80\text{px}$ memuat floating card dock $358 \times 62\text{px}$.
- **Anatomi UI & Hierarki Layer**:
  - `Expired Card` (Latar `#FFFFFF`, radius 20px, stroke gradient netral vertikal):
    - `Illustration Circle`: Lingkaran abu-abu `$84 \times 84\text{px}$` (`#F4F4F5`) dengan ikon `clock` (`#71717A`, size 40px).
    - `Title Stack`: Judul _"Sesi Meja T-04 Telah Berakhir"_ (`Inter` 18px `SemiBold`) dan deskripsi panduan ramah.
    - Hairline divider `#E4E4E7`.
    - `Invoice Meta Box` (Latar `#F4F4F5`, radius 14px):
      - No. Tagihan Terakhir: `INV-20261106-042` (`Consolas` 12px `SemiBold`).
      - Waktu Ditutup: `14:30 WIB` (`Consolas` 12px).
      - Status Meja: `Lunas (Paid)` (`Inter` 12px `SemiBold` `#10B981`).
  - `Expired Bottom Dock` (Floating Card $358 \times 62\text{px}$, radius 16px, latar `#FFFFFF`):
    - `Amber Button` (CTA Utama, tinggi $46\text{px}$, radius 12px, `#F59E0B`): Ikon `camera` + teks _"Scan Ulang QR Meja"_.
- **Tipografi & Microcopy**:
  - Judul: `Inter` 18px `SemiBold` `#09090B`.
  - Kode Invoice: `Consolas` 12px `SemiBold` tabular.
- **Evaluasi Ergonomi & Audit Polish**:
  - Mengeliminasi kebingungan pengguna saat meja sudah dibayar tamu lain atau kasir telah mereset meja. Menggunakan canonical floating bottom dock $358 \times 62\text{px}$ konsisten dengan Screen 4 & Screen 8.

---

### Screen 20: `4b. State Keranjang Kosong` (ID: `17179882555`)

- **Rute URL**: `/qr/cart/empty`
- **Peran & Skenario Pengguna**: Tampilan keranjang pesanan saat belum ada item makanan atau minuman yang dipilih oleh tamu Meja T-04.
- **Struktur Layout & Dimensi**:
  - Artboard: $390 \times 844\text{px}$ (Koordinat: $x: -856.0, y: -974.0$).
  - 3 Blok Utama:
    1. `Header Dark Card`: $390 \times 112\text{px}$, radius 24px, latar `#09090B`, tombol back circular `#18181B`.
    2. `Empty Body Container`: $390 \times 650\text{px}$, padding `[20, 16, 20, 16]`, `mainAlign: "center"`.
    3. `Dock Wrap`: $390 \times 82\text{px}$ memuat floating card dock $358 \times 62\text{px}$.
- **Anatomi UI & Hierarki Layer**:
  - `Empty Card` (Latar `#FFFFFF`, radius 20px, stroke gradient netral vertikal):
    - `Illustration Dish`: Lingkaran amber lembut `$96 \times 96\text{px}$` (`#FFFBEB`, stroke directional amber) dengan ikon `shopping-bag` (`#F59E0B`, size 44px).
    - `Title Stack`: Judul _"Keranjang Anda Masih Kosong"_ (`Inter` 18px `SemiBold`) dan deskripsi panduan ramah.
    - Hairline divider `#E4E4E7`.
    - `Quick Recommendations Box`: Label uppercase _"REKOMENDASI CEPAT MEJA T-04:"_ + 3 Chip pill terpusat (_"Butter Chicken"_, _"Garlic Naan"_, _"Mango Lassi"_).
  - `Cart Bottom Dock` (Floating Card $358 \times 62\text{px}$, radius 16px):
    - `Amber Button` (CTA Utama penuh $46\text{px}$, radius 12px, `#F59E0B`): Ikon `arrow-right` + _"Jelajahi Menu Utama"_.
- **Tipografi & Microcopy**:
  - Judul: `Inter` 18px `SemiBold` `#09090B`.
  - Rekomendasi Chips: `Inter` 12px `SemiBold` `#09090B`.
- **Evaluasi Ergonomi & Audit Polish**:
  - Empty state terpusat vertikal tanpa dead whitespace; rekomendasi chip terpusat membentuk piramida visual simetris.

---

### Screen 21: `4c. Sold-Out Guard Checkout` (ID: `17179882589`)

- **Rute URL**: `/qr/cart/sold-out`
- **Peran & Skenario Pengguna**: Modal guard darurat saat stok hidangan tiba-tiba habis di dapur (_concurrency collision_) tepat saat pengguna menekan tombol _"Pesan & Bayar"_.
- **Struktur Layout & Dimensi**:
  - Artboard: $390 \times 844\text{px}$ (Koordinat: $x: -856.0, y: -50.0$).
  - Struktur Layer Bertingkat:
    1. `Screen 4 Underlay`: Render visual realistis keranjang pesanan meja T-04 (Butter Chicken Masala x2, Naan x1, Lassi x1).
    2. `Backdrop Overlay`: $390 \times 844\text{px}$, hitam pekat dengan opacity 60% (`{"type": "solid", "color": "#000000", "opacity": 0.60}`).
    3. `Sold-Out Dialog Container`: Modal mengambang $342\text{px}$, posisi $y: 210.0$, radius 24px, padding `[28, 20, 24, 20]`.
- **Anatomi UI & Hierarki Layer**:
  - `Alert Icon`: Lingkaran merah lembut `$64 \times 64\text{px}$` (`#FFE4E6`) dengan ikon `alert-circle` merah (`#EF4444`, size 32px).
  - `Title Stack`: Judul _"Stok Hidangan Habis"_ (`Inter` 18px `SemiBold`) dan teks penjelas situasi dapur.
  - `Sold-Out Item Card` (Latar `#F4F4F5`, radius 14px):
    - `Thumb Mini`: Thumbnail hidangan $44 \times 44\text{px}$, radius 10px.
    - `Info Col`: Nama _"Butter Chicken Masala"_ (`SemiBold`) + _"2 Porsi • Rp 116.000"_ (`Inter` 12px `Medium`).
    - `Badge Out`: Pill merah muda _"Habis"_ (`#EF4444`, `SemiBold`) dengan pemisahan margin bersih tanpa tumpang tindih.
  - Microcopy panduan kembali ke cart.
  - `Amber Button` (CTA Penuh $48\text{px}$, `#F59E0B`): _"Kembali ke Keranjang"_.
- **Tipografi & Microcopy**:
  - Judul: `Inter` 18px `SemiBold` `#09090B`.
  - Badge Habis: `Inter` 11px `SemiBold` `#EF4444`.
- **Evaluasi Ergonomi & Audit Polish**:
  - Mematuhi standar WCAG 2.2 Error Prevention (3.3.4): teks nama item dan badge status terpisah rapi dengan auto-layout fill, mencegah teks terpotong atau menabrak badge.

---

### Screen 22: `7d. Menunggu Verifikasi QRIS` (ID: `17179882638`)

- **Rute URL**: `/qr/bayar/qris-waiting`
- **Peran & Skenario Pengguna**: Layar polling otomatis bagi pelanggan setelah memindai barcode QRIS di aplikasi perbankan mereka, menunggu konfirmasi sukses dari gateway Bank Indonesia.
- **Struktur Layout & Dimensi**:
  - Artboard: $390 \times 844\text{px}$ (Koordinat: $x: 27.0, y: 846.0$).
  - 3 Blok Utama:
    1. `Header Dark Card`: $390 \times 146\text{px}$, status bar + nav row + total tagihan `Rp 183.000` (`Consolas` 18px `SemiBold`).
    2. `Verification Body`: $390 \times 545\text{px}$, padding `[20, 16, 16, 16]`, gap $16\text{px}$, `mainAlign: "center"`.
    3. `Dock Wrap`: $390 \times 110\text{px}$ memuat floating card dock bertingkat $358\text{px}$.
- **Anatomi UI & Hierarki Layer**:
  - `Waiting Card` (Latar `#FFFFFF`, radius 20px, stroke gradient netral vertikal):
    - `Pulsing Radar Badge`: Lingkaran amber lembut `$84 \times 84\text{px}$` (`#FEF3C7`) dengan ikon `refresh-cw` (`#F59E0B`, size 36px).
    - `Title Stack`: Judul _"Menunggu Verifikasi Pembayaran..."_ (`Inter` 17px `SemiBold`) dan sub-judul proses gateway.
    - `Countdown Pill`: Pill gelap `#18181B` dengan ikon `clock` amber dan waktu _"Sisa Waktu: 04:59"_ (`Consolas` 13.5px `SemiBold` `#F59E0B`).
    - `Auto-Sync Banner`: Kotak hijau mint lembut (`#ECFDF5`) dengan ikon `check-circle` dan pesan _"Sistem otomatis mengecek setiap 3 detik. Jangan tutup halaman ini."_.
    - Hairline divider `#E4E4E7`.
    - `Meta Box`: Rincian kanal _"QRIS BCA Dinamis"_ dan ID Transaksi `JAM-T4-9821` (`Consolas`).
  - `Verify Bottom Dock` (Floating Card $358\text{px}$, radius 18px, latar `#FFFFFF`):
    - `Amber Button` (CTA Penuh $46\text{px}$, `#F59E0B`): Ikon `refresh-cw` + _"Cek Status Sekarang"_.
    - `Outline Button` (Tinggi $42\text{px}$, border kontras `#D4D4D8`): _"Ganti Metode Pembayaran"_.
- **Tipografi & Microcopy**:
  - Timer Countdown: `Consolas` 13.5px `SemiBold` `#F59E0B` (tabular-nums).
  - Auto-Sync Note: `Inter` 11.5px `Medium` `#047857`.
- **Evaluasi Ergonomi & Audit Polish**:
  - Mengurangi kecemasan tamu (_payment anxiety_) dengan visual pulse + countdown timer yang jelas dan jaminan auto-sync setiap 3 detik.

---

### Screen 23: `8b. Feedback Panggil Pelayan` (ID: `17179882681`)

- **Rute URL**: `/qr/T-4/panggil/feedback`
- **Peran & Skenario Pengguna**: Bottom sheet feedback konfirmasi instan setelah pelanggan menekan tombol panggil pelayan di meja, memberikan kepastian nama staf dan estimasi kedatangan.
- **Struktur Layout & Dimensi**:
  - Artboard: $390 \times 844\text{px}$ (Koordinat: $x: 914.0, y: -974.0$).
  - Struktur Layer Bertingkat:
    1. `Screen 8 Underlay`: Render visual realistis layar bantuan meja T-04 (Grid 4 tile: Alat Makan, Air, Bill, Bersihkan).
    2. `Backdrop Overlay`: $390 \times 844\text{px}$, hitam pekat opacity 60% (`{"type": "solid", "color": "#000000", "opacity": 0.60}`).
    3. `Feedback Sheet Container`: Bottom sheet $390 \times 450\text{px}$, posisi $y: 394.0$, radius atas 24px, padding `[14, 20, 28, 20]`.
- **Anatomi UI & Hierarki Layer**:
  - `Handle Wrap`: Pill bar geser atas $36 \times 4\text{px}$ (`#D4D4D8`).
  - `Success Icon`: Lingkaran hijau mint `$60 \times 60\text{px}$` (`#ECFDF5`) dengan ikon `check-circle` (`#10B981`, size 32px).
  - `Header Stack`: Judul _"Panggilan Terkirim!"_ (`Inter` 18px `SemiBold`) dan sub-judul konfirmasi meja T-04.
  - Hairline divider `#E4E4E7`.
  - `Server Card Active` (Latar `#F4F4F5`, radius 14px):
    - `Server Avatar`: Lingkaran avatar pelayan dengan ikon `bell`.
    - `Server Text`: _"Mas Budi sedang menuju Meja T-04"_ (`SemiBold`) + _"Keperluan: Refill Air Minum & Alat Makan"_.
  - `Floating Timer Banner` (Latar `#FFFBEB`, stroke directional amber):
    - Kiri: Ikon `clock` amber + teks _"Menunggu Pelayan Datang"_.
    - Kanan: Estimasi kedatangan _"~2 Menit"_ (`Consolas` 13px `SemiBold` `#F59E0B`).
  - `Cancel Button` (Tinggi $44\text{px}$, border solid `#FECACA`): Teks _"Batalkan Panggilan"_ (`#EF4444`, `SemiBold`).
- **Tipografi & Microcopy**:
  - Judul: `Inter` 18px `SemiBold` `#09090B`.
  - Estimasi Waktu: `Consolas` 13px `SemiBold` `#F59E0B`.
- **Evaluasi Ergonomi & Audit Polish**:
  - Border tombol batalkan menggunakan warna solid `#FECACA` yang tegas dan tidak menghilang ke latar belakang kartu. Underlay realistis memberikan kedalaman visual natural saat modal terbuka.

---

## 🔒 Ringkasan Eksekutif & Kunci Konsistensi

1. **Bobot Font SemiBold**: Seluruh 23 screen mengunci bobot `SemiBold` untuk hierarki judul, tombol CTA, nominal harga, dan label penting; membebaskan UI dari kesan berat font `Bold` generik.
2. **Pola Header Hirarkis Bersih**: `Header Dark Card` hanya dipakai pada katalog utama (Screen 1 & 1c). Sub-layar lainnya memakai `Header Simple White` (92px) yang tenang dan membebaskan mata dari kejenuhan visual.
3. **Penyelarasan Desain Sistem**: Dokumen ini menjadi referensi tunggal penguncian kode warna, aturan border gradient vertikal ($1\text{px}$ $1.0 \rightarrow 0.10$), wadah tiket receipt dengan lekukan side notch cutouts, dan integrasi operasional restoran JaMeja.

---

# BAGIAN 4: ARSITEKTUR NATIVE PROTOTYPING FIGCRAFT

Pengalaman interaktif pelanggan JaMeja Mobile QR tidak hanya tersedia dalam bentuk web HTML prototipe, tetapi juga terkonfigurasi secara **Native di dalam Engine FigCraft Desktop**.

## 4.1 Konfigurasi Flow & Device Presenter

- **Starting Flow**: _"JaMeja Mobile QR Experience"_ pada frame [1. Menu Utama](../exports/1_Menu_Utama.png) (ID: `17179878779`).
- **Device Emulation**: `iPhone 14` ($390 \times 844\text{px}$), mode `responsive: true`.
- **Presenter Options**: `scale: "fit"`, `deviceFrame: true`, `hotspotHints: true` (layar akan mengedipkan area klik saat pointer menekan bagian non-interaktif).

## 4.2 Matriks Navigasi & Transisi Antar Layar

| Layar Asal          | Elemen Pemicu (Trigger)               | Layar Tujuan                   | Jenis Transisi |  Arah  |
| ------------------- | ------------------------------------- | ------------------------------ | :------------: | :----: |
| `1. Menu Utama`     | `Card Butter Chicken`                 | `2. Detail Item`               |   `slideIn`    |  Left  |
| `1. Menu Utama`     | `Card Garlic Naan`                    | `2. Detail Item`               |   `slideIn`    |  Left  |
| `1. Menu Utama`     | `Floating Cart Dock`                  | `4. Keranjang Pesanan`         |   `slideIn`    |  Left  |
| `1. Menu Utama`     | `Btn Add 1` / `Btn Add 2`             | `4. Keranjang Pesanan`         |   `instant`    |   —    |
| `2. Detail Item`    | `Amber Button` (_Tambah ke Cart_)     | `3. Kustomisasi & Modifier`    |   `slideIn`    | Bottom |
| `3. Kustomisasi`    | `Amber Button` (_Simpan Modifier_)    | `4. Keranjang Pesanan`         |   `slideIn`    |  Left  |
| `4. Keranjang`      | `Amber Button` (_Kirim ke Dapur_)     | `5. Status Pesanan`            |   `slideIn`    |  Left  |
| `5. Status Pesanan` | `Amber Button` (_Lihat Tagihan Meja_) | `6. Tagihan / Bill A`          |   `slideIn`    |  Left  |
| `5. Status Pesanan` | `Btn Call Waiter`                     | `8. Panggil Pelayan`           |   `slideIn`    |  Left  |
| `6. Tagihan A & B`  | `Pilih Metode Pembayaran`             | `6b. Drawer Pilih Pembayaran`  |   `slideIn`    | Bottom |
| `6. Tagihan A & B`  | `Amber Button` (_Bayar Mandiri_)      | `7. Bayar Mandiri (QRIS)`      |   `slideIn`    |  Left  |
| `6b. Drawer`        | `Amber Button` (_Lanjut Bayar_)       | `7. Bayar Mandiri (QRIS)`      |   `slideIn`    |  Left  |
| `6b. Drawer`        | `Close Btn` (_Silang Tutup_)          | `6. Tagihan / Bill A`          |   `slideOut`   | Bottom |
| `7. Bayar QRIS`     | `Amber Button` (_Cek Status Bayar_)   | `7b. Berhasil Dibayar`         |   `slideIn`    |  Left  |
| `7.1. Bayar Tunai`  | `Bottom Link` (_Ganti Metode Lain_)   | `6. Tagihan / Bill A`          |   `slideIn`    | Right  |
| `7b. Berhasil`      | `Ghost Button` (_Lihat Status Dapur_) | `5. Status Pesanan`            |   `slideIn`    |  Left  |
| `7b. Berhasil`      | `Bottom Link` (_Kembali ke Menu_)     | `1. Menu Utama`                |   `slideIn`    | Right  |
| `7c. Gagal Bayar`   | `Ghost Button` (_Coba Bayar Lagi_)    | `7. Bayar Mandiri (QRIS)`      |   `instant`    |   —    |
| `7c. Gagal Bayar`   | `Bottom Link` (_Pilih Metode Lain_)   | `6. Tagihan / Bill A`          |   `slideIn`    | Right  |
| `7d. Tunggu QRIS`   | `Ghost Button` (_Cek Status_)         | `7b. Berhasil Dibayar`         |   `slideIn`    |  Left  |
| `8. Panggil Waiter` | `Amber Button` (_Panggil_)            | `8b. Feedback Panggil Pelayan` |   `slideIn`    |  Left  |
| `8b. Feedback`      | `Ghost Button` (_Batalkan Panggilan_) | `1. Menu Utama`                |   `slideIn`    | Right  |
| `8b. Feedback`      | `Bottom Link` (_Kembali ke Menu_)     | `1. Menu Utama`                |   `slideIn`    | Right  |

## 4.3 Navigation Stack & 16 Back Buttons

Sebanyak **16 tombol kembali (`Btn Back`)** unboxed chevron di seluruh layar flow sekunder telah dikonfigurasi dengan aksi native `{type: "back"}`. Ini menjamin pengguna dapat menelusuri alur mundur secara alami tanpa melompat ke root canvas.

## 4.4 Cara Menguji Prototype di FigCraft Desktop

- **Floating Live Preview**: Tekan **`Shift + Space`** di aplikasi FigCraft untuk membuka popup preview interaktif yang mengikuti perubahan kanvas secara _live_.
- **Full Presentation Mode**: Tekan **`Alt + Ctrl + Enter`** (atau tombol Play di pojok kanan atas window FigCraft) untuk membuka kanvas presentasi layar penuh.
- **Audit Otomatis**: Jalankan `python scripts/audit_prototype_links.py` untuk memverifikasi integritas link interaksi secara berkala.
