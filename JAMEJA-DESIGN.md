---
version: "alpha"
name: "JaMeja POS Design System"
description: "High-density tactile restaurant POS, floor plan management, and real-time order counter system combining monochrome zinc foundations with high-contrast semantic table states."
colors:
  primary: "#09090B"
  on-primary: "#FFFFFF"
  primary-container: "#27272A"
  on-primary-container: "#FAFAFA"
  secondary: "#4D4D57"
  on-secondary: "#FFFFFF"
  secondary-container: "#F4F4F6"
  on-secondary-container: "#18181B"
  tertiary: "#2563EB"
  on-tertiary: "#FFFFFF"
  tertiary-container: "#EFF6FF"
  on-tertiary-container: "#1E40AF"
  neutral: "#F8F8FA"
  surface: "#FFFFFF"
  surface-well: "#F4F4F5"
  surface-muted: "#F1F5F9"
  surface-sidebar: "#FAFAFA"
  border-subtle: "#E4E4E7"
  text-primary: "#09090B"
  text-secondary: "#18181B"
  text-muted: "#71717A"
  text-slate-hint: "#64748B"
status:
  available-bg: "#F1F5F9"
  available-text: "#1E293B"
  available-border: "#94A3B8"
  occupied-bg: "#FEF3C7"
  occupied-text: "#92400E"
  occupied-border: "#F59E0B"
  billed-bg: "#FFEDD5"
  billed-text: "#9A3412"
  billed-border: "#F97316"
  calling-bg: "#FFE4E6"
  calling-text: "#9F1239"
  calling-border: "#F43F5E"
  reserved-bg: "#F3E8FF"
  reserved-text: "#5B21B6"
  reserved-border: "#A855F7"
  dirty-bg: "#EFEBE9"
  dirty-text: "#4E342E"
  dirty-border: "#A1887F"
  blocked-bg: "#E4E4E7"
  blocked-text: "#3F3F46"
  blocked-border: "#71717A"
  success-bg: "#ECFDF5"
  success-text: "#065F46"
figcraft-styles:
  # 25 Official FigCraft Live Desktop Style Tokens (Replaces 79 Legacy Green Styles S:1 - S:79)
  Surface/Canvas: "S:25769804815"
  Surface/Card: "S:25769804816"
  Surface/Well: "S:25769804817"
  Surface/Muted: "S:25769804818"
  Surface/Sidebar: "S:25769804819"
  Field/Border-Subtle: "S:25769804820"
  Text/Primary: "S:25769804821"
  Text/Secondary: "S:25769804822"
  Text/Muted: "S:25769804823"
  Text/Slate-Hint: "S:25769804824"
  Text/Inverse: "S:25769804825"
  Brand/Primary-Solid: "S:25769804826"
  Brand/Primary-Container: "S:25769804827"
  Brand/Secondary: "S:25769804828"
  Brand/Secondary-Container: "S:25769804829"
  Brand/Accent-Blue: "S:25769804830"
  Brand/Accent-Blue-Subtle: "S:25769804831"
  Status/Available: "S:25769804832"
  Status/Occupied: "S:25769804833"
  Status/Occupied-Text: "S:25769804834"
  Status/Billed: "S:25769804835"
  Status/Calling: "S:25769804836"
  Status/Reserved: "S:25769804837"
  Status/Dirty: "S:25769804838"
  Status/Success: "S:25769804839"
strokes:
  # Fav Border Styles (ID: 17179875895) - Directional Specular Strokes (Zero Harsh / Flashy Borders)
  # RULE: Semua border wajib menggunakan directional gradient vertikal sesuai warna elemen (Top: 100% opacity -> Bottom: 10% opacity).
  # EXCEPTION: Border solid tegas HANYA boleh dipakai untuk kondisi sangat mendesak / P0 critical highlight.
  neutral-specular:
    type: "gradient"
    kind: "linear"
    direction: "vertical (top-to-bottom)"
    from: [0.5, 0.0]
    to: [0.5, 1.0]
    stops:
      - position: 0.0
        color: "#E4E4E7"
        opacity: 1.0
      - position: 1.0
        color: "#E4E4E7"
        opacity: 0.10
    weight: "1px"
  primary-specular:
    type: "gradient"
    kind: "radial"
    from: [0.5, 0.0]
    to: [0.5, 1.0]
    stops:
      - position: 0.0
        color: "#FFFFFF"
        opacity: 1.0
      - position: 1.0
        color: "#FFFFFF"
        opacity: 0.10
    weight: "1px"
  status-specular:
    type: "gradient"
    kind: "linear"
    direction: "vertical (top-to-bottom)"
    from: [0.5, 0.0]
    to: [0.5, 1.0]
    fadeTopToBottom: true
    topOpacity: 1.0
    bottomOpacity: 0.10
    weight: "1px"
  urgent-alert-solid:
    type: "solid"
    color: "#F43F5E"
    weight: "1.5px"
    purpose: "Hanya untuk kondisi darurat P0 / meja calling berulang / critical warning"
typography:
  display-metric:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "2rem"
    fontWeight: 700
    lineHeight: "1.15"
    letterSpacing: "-0.03em"
    fontFeature: "'tnum' on, 'cv05' on"
  h1:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: "1.25"
    letterSpacing: "-0.025em"
  h2:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: "1.35"
    letterSpacing: "-0.015em"
  h3:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: "1.4"
    letterSpacing: "-0.01em"
  body-md:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: "1.5"
    letterSpacing: "0em"
  body-sm:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: "1.4"
    letterSpacing: "0em"
  label-caps:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
    lineHeight: "1.2"
    letterSpacing: "0.04em"
  mono-num:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: "1.3"
    letterSpacing: "0em"
rounded:
  xs: "6px"
  sm: "8px"
  md: "10px"
  lg: "12px"
  xl: "16px"
  2xl: "20px"
  full: "9999px"
spacing:
  2xs: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "24px"
  2xl: "32px"
  3xl: "48px"
components:
  button-primary:
    backgroundType: "gradient"
    gradientKind: "linear"
    gradientStops:
      - position: 0.0
        color: "#525252" # Neutral Gray (RGB 82, 82, 82)
      - position: 1.0
        color: "#0A0A0A" # Near Black / Zinc-950 (RGB 10, 10, 10)
    stroke: "{strokes.primary-specular}"
    textColor: "#FFFFFF"
    iconStroke: "#FFFFFF"
    typography: "{typography.h3}"
    rounded: "{rounded.md}"
    padding: "{spacing.sm}"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.primary-container}"
    stroke: "{strokes.primary-specular}"
    textColor: "{colors.on-primary-container}"
    typography: "{typography.h3}"
    rounded: "{rounded.md}"
    padding: "{spacing.sm}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    stroke: "{strokes.neutral-specular}"
    textColor: "{colors.primary}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    padding: "{spacing.xs}"
    height: "36px"
  button-ghost:
    backgroundColor: "{colors.secondary-container}"
    textColor: "{colors.on-secondary-container}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    padding: "{spacing.xs}"
  search-input:
    backgroundColor: "{colors.surface}"
    stroke: "{strokes.neutral-specular}"
    textColor: "{colors.primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: "{spacing.sm}"
    height: "40px"
  segmented-control-well:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.secondary}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "{spacing.2xs}"
  dish-card:
    backgroundColor: "{colors.surface}"
    stroke: "{strokes.neutral-specular}"
    textColor: "{colors.primary}"
    typography: "{typography.h3}"
    rounded: "{rounded.lg}"
    padding: "{spacing.sm}"
    width: "229px"
    height: "240px"
  order-id-chip:
    backgroundColor: "{colors.secondary-container}"
    textColor: "{colors.primary}"
    typography: "{typography.mono-num}"
    rounded: "{rounded.full}"
    padding: "0px 8px"
    height: "24px"
  fulfilment-segmented-well:
    backgroundColor: "{colors.secondary-container}"
    rounded: "{rounded.md}"
    padding: "3px"
    gap: "3px"
    height: "36px"
  fulfilment-segment-active:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    stroke: "{strokes.neutral-specular}"
    rounded: "{rounded.sm}"
    height: "30px"
  order-item-panel:
    backgroundColor: "{colors.surface}"
    stroke: "{strokes.neutral-specular}"
    textColor: "{colors.primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: "12px 0px"
    width: "358px"
    height: "100px"
    thumbSize: "74px"
    thumbRadius: "{rounded.lg}"
  kot-status-strip:
    backgroundColor: "{colors.surface-muted}"
    stroke: "{strokes.neutral-specular}"
    textColor: "{colors.primary}"
    hintColor: "{colors.text-muted}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "0px 10px"
    height: "36px"
    gap: "7px"
  secondary-action-button:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    stroke: "{strokes.neutral-specular}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    height: "36px"
    width: "114.67px"
  checkout-primary-cta:
    backgroundType: "gradient"
    gradientKind: "linear"
    gradientStops:
      - position: 0.0
        color: "#525252"
      - position: 1.0
        color: "#0A0A0A"
    stroke: "{strokes.primary-specular}"
    textColor: "#FFFFFF"
    iconStroke: "#FFFFFF"
    typography: "{typography.h2}"
    rounded: "{rounded.lg}"
    height: "52px"
    gap: "8px"
  table-node-available:
    backgroundColor: "{colors.status-available-bg}"
    stroke: "{strokes.status-specular}"
    textColor: "{colors.status-available-text}"
    typography: "{typography.h2}"
    rounded: "{rounded.xl}"
    size: "86px"
  table-node-selected:
    backgroundColor: "{colors.tertiary-container}"
    stroke: "{strokes.status-specular}"
    textColor: "{colors.on-tertiary-container}"
    typography: "{typography.h2}"
    rounded: "{rounded.xl}"
    size: "86px"
  table-node-occupied:
    backgroundColor: "{colors.status-occupied-bg}"
    stroke: "{strokes.status-specular}"
    textColor: "{colors.status-occupied-text}"
    typography: "{typography.h2}"
    rounded: "{rounded.xl}"
    size: "86px"
  table-node-billed:
    backgroundColor: "{colors.status-billed-bg}"
    stroke: "{strokes.status-specular}"
    textColor: "{colors.status-billed-text}"
    typography: "{typography.h2}"
    rounded: "{rounded.xl}"
    size: "86px"
  table-node-calling:
    backgroundColor: "{colors.status-calling-bg}"
    stroke: "{strokes.status-specular}"
    textColor: "{colors.status-calling-text}"
    typography: "{typography.h2}"
    rounded: "{rounded.xl}"
    size: "86px"
  table-node-reserved:
    backgroundColor: "{colors.status-reserved-bg}"
    stroke: "{strokes.status-specular}"
    textColor: "{colors.status-reserved-text}"
    typography: "{typography.h2}"
    rounded: "{rounded.xl}"
    size: "86px"
  table-node-dirty:
    backgroundColor: "{colors.status-dirty-bg}"
    stroke: "{strokes.status-specular}"
    textColor: "{colors.status-dirty-text}"
    typography: "{typography.h2}"
    rounded: "{rounded.xl}"
    size: "86px"
  table-node-blocked:
    backgroundColor: "{colors.status-blocked-bg}"
    stroke: "{strokes.status-specular}"
    textColor: "{colors.status-blocked-text}"
    typography: "{typography.h2}"
    rounded: "{rounded.xl}"
    size: "86px"
  badge-tertiary:
    backgroundColor: "{colors.tertiary}"
    textColor: "{colors.on-tertiary}"
    typography: "{typography.label-caps}"
    rounded: "{rounded.full}"
    padding: "{spacing.2xs}"
  badge-success:
    backgroundColor: "{colors.status-success-bg}"
    textColor: "{colors.status-success-text}"
    typography: "{typography.label-caps}"
    rounded: "{rounded.full}"
    padding: "{spacing.2xs}"
  caption-metadata:
    backgroundColor: "{colors.border-subtle}"
    textColor: "{colors.text-muted}"
    typography: "{typography.mono-num}"
    rounded: "{rounded.xs}"
    padding: "{spacing.2xs}"
  sidebar-container:
    backgroundColor: "#FAFAFA"
    width: "240px"
    height: "1024px"
  sidebar-nav-item-active:
    backgroundType: "gradient"
    gradientKind: "linear"
    gradientStops:
      - position: 0.0
        color: "#525252"
      - position: 1.0
        color: "#0A0A0A"
    textColor: "#FFFFFF"
    iconStroke: "#FFFFFF"
    typography: "{typography.h3}"
    rounded: "9px"
    height: "34px"
    padding: "0px 10px"
  sidebar-nav-item-inactive:
    backgroundColor: "transparent"
    textColor: "{colors.secondary}"
    iconStroke: "{colors.text-muted}"
    typography: "{typography.h3}"
    rounded: "9px"
    height: "34px"
    padding: "0px 10px"
  sidebar-user-dock:
    backgroundColor: "transparent"
    height: "62px"
    padding: "10px 10px 12px 10px"
    avatarSize: "26px"
---

## Overview

JaMeja POS embodies "Tactile Operational Clarity" — a design language engineered for high-throughput restaurant floors, counter terminals, and hospitality command centers. Instead of decorative marketing flourishes, the interface pairs a quiet monochrome zinc/obsidian foundation with high-contrast semantic color fills that activate exclusively when communicating live operational states (table occupancy, waiter calls, kitchen ticket statuses, and active selections).

- **Brand Voice & Tone:** Direct, operational, zero-ambiguity. Labels use exact nouns and action verbs (`Charge $58.54`, `Sapa Meja`, `Terima & Proses`, `Not sent to kitchen yet`) so staff never hesitate during peak service hours.
- **System Dials:**
  - **RHYTHM: 2/5** — Uniform, predictable grid and panel structures across POS, Tables, and Dashboard views to reinforce staff muscle memory.
  - **MOTION: 2/5** — Crisp 150ms–220ms state transitions (`cubic-bezier(0.22, 1, 0.36, 1)`) for drawer slides, segmented pill switches, and button press states without decorative loops.
  - **DENSITY: 4/5** — High information density designed for 1024px–1440px landscape touchscreens, keeping menu grids, floor maps, and live bill calculations visible simultaneously without modal clutter.

## Brand Essence & Atmosphere ("The Whole Vibe")

JaMeja POS and its customer touchpoints operate on a defining core aesthetic:

> **"Quiet Daylight Precision meets Warm Ambient Hospitality"**  
> _(Ketelitian Alat Kerja Siang Hari yang Tenang dipadukan dengan Kehangatan Ruang Restoran yang Intim)_

### 1. Dualitas Visual: Daylight Tools vs Ambient Hospitality

- **Daylight Operational Surfaces (POS, Floor Plan, Kitchen Displays, Customer Menu):**
  - Menggunakan fondasi canvas berdaya silau rendah (_low-glare matte canvas_) `#F8F8FA`.
  - Kartu interaktif putih murni `#FFFFFF` dibingkai oleh **Directional Specular Top-Light Stroke (Fav Border Styles ID: 17179875895)**: linear gradient $1\text{px}$ vertikal (`#E4E4E7` 100% opacity di sisi atas memudar ke 10% opacity di sisi bawah), menghilangkan garis hitam kaku dan menghadirkan ilusi cahaya jatuh alami yang tenang.
  - Chrome (header, sidebar, container) dijaga tetap tenang (_quiet chrome_), tidak menuntut perhatian.
  - **Kekayaan visual dan kehangatan datang langsung dari dunia nyata**: fotografi makanan berkualitas tinggi yang lezat (kari bermentega hangat, roti naan keemasan, minuman segar) dan status operasional yang hidup.
- **Ambient Hospitality Moments (Auth, Splash, Hero, Brand Story):**
  - Menampilkan atmosfer restoran nyata yang hangat, redup, dan berkelas: pencahayaan lampu temaram (_ambient dining room_), meja kayu gelap, nuansa interior intim.
  - Dipadukan secara kontras dengan kartu formulir atau dialog kerja yang ultra-presisi, bersih, dan percaya diri.

### 2. Tactile Physical Hardware (Sentuhan Mesin Fisik)

- JaMeja menolak tampilan "flat digital murahan". Elemen-elemen interaktif utamanya dirancang menyerupai tombol instrumen fisik atau keycap keyboard premium:
  - Tombol aksi utama transaksi (`Charge $...`, `Masuk`) memiliki gradien linear obsidian taktil diagonal (`#525252` ke `#0A0A0A`) dengan kontras teks putih solid `#FFFFFF`.
  - Node meja pada denah ($86\times86\text{px}$) berbentuk _squircle_ bersandaran kursi fisik ($28\times5\text{px}$ dan $5\times28\text{px}$), menghadirkan representasi spasial taktil yang langsung dikenali staf.
  - Segmented control well memiliki kedalaman inset lembut (`#F4F4F5`), di mana tab aktif terangkat bersih bagai sakelar fisik.

### 3. Calm Under Rush Hour (Ketenangan di Jam Sibuk)

- Menghadirkan efisiensi tinggi tanpa memicu kepanikan visual:
  - Informasi sangat padat (_density 4/5_) namun tertata dalam ritme 4px grid yang rapi.
  - Warna kromatik berenergi tinggi (Amber, Crimson, Violet, Emerald, Electric Blue) **hanya menyala sebagai telemetri status** (meja terisi, waiter dipanggil, reservasi tiba, makanan siap disajikan).
  - Saat lantai restoran tenang, seluruh layar kembali ke palet monokromatik netral yang damai.

---

## What is NOT JaMeja Vibes ("Anti-Aesthetic Guardrails")

Aturan batas tegas (_anti-persona_) ini wajib dijaga agar desain tidak terdistorsi oleh tren generik atau kebiasaan buruk AI:

1. ❌ **BUKAN SaaS Tech-Bro / Cyberpunk Neon**:
   - DILARANG menggunakan gradien ungu-ke-pink neon (`#7C3AED` $\rightarrow$ `#EC4899`), background obsidian gelap gulita dengan garis bercahaya (_glow_), orbs radial melayang, atau grid partikel futuristik. JaMeja melayani bisnis kuliner & perhotelan (_hospitality_), bukan crypto exchange atau terminal hacker.
2. ❌ **BUKAN Consumer App yang Centil / Playful**:
   - DILARANG menggunakan warna pastel permen karet, font membulat kartun, ilustrasi 3D menggembung, animasi memantul (_bouncy spring physics_), atau emoji di judul dan label (`Masuk POS! 👋✨`, `Keranjang 🛒`). Kasir dan staf bekerja di bawah tekanan kecepatan dan akurasi finansial.
3. ❌ **BUKAN E-Commerce / Marketplace Diskonan yang Bising**:
   - DILARANG banner promosi kelap-kelip, stiker countdown diskon mencolok, badge bertumpuk (`HOT DEAL 🔥`, `SUPER SALE`), atau layout sesak yang mengaburkan daftar menu utama.
4. ❌ **BUKAN Glassmorphism Berat (Blurry Blobs)**:
   - DILARANG tumpukan lapisan kaca buram transparan (`backdrop-filter: blur(20px)`). Efek ini menurunkan performa frame rate di tablet POS dan menurunkan keterbacaan teks pesanan di bawah lampu restoran.
5. ❌ **BUKAN Software POS Jadul / Kaku Era 2000-an**:
   - DILARANG tombol kotak kaku abu-abu dengan bevel 3D murahan, teks tanpa hierarki tipe, atau tabel data mentah ala Excel yang memicu kelelahan mata.
6. ❌ **BUKAN Border Mencolok, Hitam Tegas, atau Wireframe Kasar (Anti-Harsh & Flashy Outlines)**:
   - DILARANG menggunakan outline hitam pekat (`#09090B`), border warna mencolok/neon, atau garis solid seragam tebal di sekeliling kartu, panel, search bar, dan komponen standar. Border tegas seragam membuat tampilan visual terasa sesak, ramai, dan cepat melelahkan mata (_visual fatigue_).
   - **Alternatif Standar (DNA Fav Border Styles — ID: 17179875895)**: Seluruh border WAJIB memakai directional gradient stroke ($1\text{px}$, fade vertikal dari 100% opacity di tepi atas menuju 10% opacity di tepi bawah) dengan warna yang disesuaikan pada elemen yang ingin dipakai (misal netral, brand, atau status). Untuk tombol taktil gelap, gunakan radial specular highlight stroke (`#FFFFFF` $1.0 \rightarrow 0.10$).
   - **Pengecualian Ketat (Border Tegas Hanya untuk Urgent / Highlight Kritis)**: Border solid tegas **HANYA** diperbolehkan untuk elemen yang benar-benar memerlukan sorotan darurat (_high urgency / P0 alert_), seperti:
     - Meja dalam status `Calling` berulang yang butuh tindakan pelayan seketika.
     - Peringatan error fatal sistem / konfirmasi pembatalan destruktif transaksi.
     - Indikator ketajaman fokus keyboard untuk kepatuhan aksesibilitas (WCAG AA).
       Di luar kondisi sangat mendesak ini, border kaku solid dilarang keras.

---

## Colors

Every color token in JaMeja POS passes the one-sentence purpose test: neutral monochrome handles structure, while chromatic hues are strictly reserved for operational telemetry.

> [!IMPORTANT]
> **Eliminasi 79 Legacy Green Styles & Penyelarasan FigCraft Live Tokens**:
> Sebanyak 79 style usang (termasuk 56 varian hijau seperti Hijau Hutan, Lime Sinyal, Hijau Neon, dan Hijau Tunas) telah dihapus dari file kanvas FigCraft. Kanvas kini diselaraskan penuh dengan **25 Style Tokens Resmi JaMeja POS** (`S:25769804815` s/d `S:25769804839`).

### Core Design Foundations & Telemetry

- **Primary / Highlight Obsidian Gradient (`#525252` to `#0A0A0A`):** Anchors primary transaction actions (`Charge $58.54`, `+ Add table`, Checkout, Primary Commit) using a tactile linear gradient (`linear-gradient(135deg, #525252 0%, #0A0A0A 100%)`, Stop 0%: `#525252` Neutral Gray, Stop 100%: `#0A0A0A` Zinc-950) with solid `#FFFFFF` text and solid `#FFFFFF` stroke icons, separating primary commitments from secondary tools.
- **Secondary Slate (`#4D4D57`) & Muted Zinc (`#71717A`):** Provides clear hierarchy for dish preparation times (`Mains · 12 min`), table seat counts (`4 seats`), and financial line items (`Subtotal`, `Service charge (3%)`) without visual noise.
- **Canvas & Surface (`#F8F8FA` / `#FFFFFF` / `#F4F4F5` / `#FAFAFA`):** Establishes a low-glare daylight workspace (`#F8F8FA`) that lets pure white interactive cards (`#FFFFFF`) stand out cleanly with a `1px solid #E4E4E7` hairline border, while inset well backgrounds (`#F4F4F5`) frame search inputs and segmented tabs.
- **Tertiary Electric Blue (`#2563EB` / `#EFF6FF`):** Functions as the active selection and analytics focus token — marking the currently selected table (`T-4`), inline edit links (`+ Add note`), and primary revenue trend lines.
- **Semantic Floor Plan & Kitchen States (High-Contrast Fills):**
  - **Available (`#F1F5F9` fill, `#94A3B8` border, `#1E293B` text):** Recedes visually so open tables remain calm until needed.
  - **Occupied / In Use (`#FEF3C7` fill, `#F59E0B` border, `#92400E` text):** Warm amber glow signals active diners currently seated.
  - **Billed (`#FFEDD5` fill, `#F97316` border, `#9A3412` text):** Orange state highlights tables awaiting payment collection.
  - **Calling (`#FFE4E6` fill, `#F43F5E` border, `#9F1239` text):** Urgent rose-crimson alert for tables requesting immediate waiter assistance.
  - **Reserved / Hold (`#F3E8FF` fill, `#A855F7` border, `#5B21B6` text):** Violet fill distinguishes upcoming reservations (`19:30`) or held tables (`T-5`) from walk-in availability.
  - **Dirty (`#EFEBE9` fill, `#A1887F` border, `#4E342E` text):** Warm taupe indicates tables requiring bussing before reset.
  - **Blocked (`#E4E4E7` fill, `#71717A` border, `#3F3F46` text):** Desaturated zinc marks out-of-service tables (`T-14`).
  - **Success / Served (`#ECFDF5` fill, `#065F46` text):** Emerald indicator reserved for completed kitchen items (`Served`), positive revenue deltas (`+8.4%`), and dish sales totals.

### FigCraft Live Desktop Style Tokens Mapping (25 Registered Tokens)

| FigCraft Style ID | Nama Token di FigCraft          | Hex Code  | Deskripsi & Peran Desain                                              |
| ----------------- | ------------------------------- | :-------: | --------------------------------------------------------------------- |
| `S:25769804815`   | **`Surface/Canvas`**            | `#F8F8FA` | Latar utama kanvas aplikasi berdaya silau rendah (_low-glare matte_). |
| `S:25769804816`   | **`Surface/Card`**              | `#FFFFFF` | Latar kartu menu, panel pesanan, dialog modal, tab aktif.             |
| `S:25769804817`   | **`Surface/Well`**              | `#F4F4F5` | Cekungan segmented control well, input search field, stepper well.    |
| `S:25769804818`   | **`Surface/Muted`**             | `#F1F5F9` | Strip peringatan tiket dapur (KOT strip), badge status netral.        |
| `S:25769804819`   | **`Surface/Sidebar`**           | `#FAFAFA` | Latar panel navigasi bilah sisi kiri (_sidebar dock_).                |
| `S:25769804820`   | **`Field/Border-Subtle`**       | `#E4E4E7` | Garis tepi specular pembatas kartu dan pemisah zona kerja.            |
| `S:25769804821`   | **`Text/Primary`**              | `#09090B` | Judul menu, harga item terpilih, total tagihan kasir.                 |
| `S:25769804822`   | **`Text/Secondary`**            | `#18181B` | Catatan koki dapur (_kitchen notes_), inisial avatar profil staf.     |
| `S:25769804823`   | **`Text/Muted`**                | `#71717A` | Placeholder pencarian, shortcut keyboard `⌘K`, subtitle brand.        |
| `S:25769804824`   | **`Text/Slate-Hint`**           | `#64748B` | Label subtotal, label pajak/service charge, petunjuk cetak KOT.       |
| `S:25769804825`   | **`Text/Inverse`**              | `#FFFFFF` | Teks putih solid di atas tombol primer taktil gelap.                  |
| `S:25769804826`   | **`Brand/Primary-Solid`**       | `#09090B` | Warna dasar komitmen transaksi obsidian kasir.                        |
| `S:25769804827`   | **`Brand/Primary-Container`**   | `#27272A` | Kontainer gelap & state hover tombol transaksi primer.                |
| `S:25769804828`   | **`Brand/Secondary`**           | `#4D4D57` | Aksi tombol sekunder, label persiapan hidangan (`12 min`).            |
| `S:25769804829`   | **`Brand/Secondary-Container`** | `#F4F4F6` | Pill order ID chip (`#1042`), background stepper `- 1 +`.             |
| `S:25769804830`   | **`Brand/Accent-Blue`**         | `#2563EB` | Aksen meja terpilih (`T-4`), tautan `+ Add note`, grafik analitik.    |
| `S:25769804831`   | **`Brand/Accent-Blue-Subtle`**  | `#EFF6FF` | Latar seleksi meja denah dan badge analitik aktif.                    |
| `S:25769804832`   | **`Status/Available`**          | `#F1F5F9` | Status meja kosong (_Available_), tidak menuntut perhatian.           |
| `S:25769804833`   | **`Status/Occupied`**           | `#FEF3C7` | Status meja terisi tamu (_In Use_ / _Occupied_).                      |
| `S:25769804834`   | **`Status/Occupied-Text`**      | `#92400E` | Teks & border meja terisi tamu serta badge status _Preparing_.        |
| `S:25769804835`   | **`Status/Billed`**             | `#FFEDD5` | Status meja menunggu penagihan/pembayaran (_Billed_).                 |
| `S:25769804836`   | **`Status/Calling`**            | `#FFE4E6` | Peringatan darurat pelayan dipanggil meja (_Calling_).                |
| `S:25769804837`   | **`Status/Reserved`**           | `#F3E8FF` | Status reservasi tamu mendatang (_Reserved / Hold_).                  |
| `S:25769804838`   | **`Status/Dirty`**              | `#EFEBE9` | Status meja kotor yang membutuhkan bussing (_Dirty_).                 |
| `S:25769804839`   | **`Status/Success`**            | `#ECFDF5` | Status hidangan selesai dimasak (_Served_) & metrik positif.          |

## Typography

The system uses **Inter** as its primary UI superfamily for superior legibility at compact sizes, paired with **JetBrains Mono** for tabular ticket IDs and keyboard shortcuts.

- **Display Metric (`display-metric` — 32px / 700 / `-0.03em`):** Engineered for top-level financial KPIs (`$20,520.32`, `$342,323.44`) with `font-variant-numeric: tabular-nums` enabled so columns and live counters never jitter.
- **Heading 1 (`h1` — 22px / 700 / `-0.025em`):** Used for workspace greetings (`Good afternoon, Ana`), drawer titles (`Inbox`), and the final payable amount (`$58.54`) in the checkout panel.
- **Heading 2 (`h2` — 16px / 600 / `-0.015em`):** Applied to table identifiers (`T-1` through `T-14`) and card section headers (`Revenue Trends`, `Current order`) for instant mid-range scanning.
- **Heading 3 (`h3` — 14px / 600 / `-0.01em`):** Standardizes dish titles (`Butter Chicken`, `Garlic Naan`), prices (`$20.90`), and primary CTA labels.
- **Body Medium & Small (`body-md` 14px / `body-sm` 12px):** Handles order modifiers (`Extra gravy · Less spice`), pickup notes, and inbox message descriptions with comfortable 1.4–1.5 line height.
- **Label Caps (`label-caps` — 11px / 600 / `0.04em`):** Powers compact status pills (`In use`, `Calling`, `Popular`) and sidebar section headers (`WORKSPACE`).

## Layout

Layouts are structured around fixed operational zones and scrollable content wells so primary navigation and checkout actions never scroll out of reach.

- **App Shell Grid:**
  - **Dashboard & POS Shell Grid:**
    - **Fixed Left Sidebar (`240px`):** Lebar $240\text{px}$, Fill `#FAFAFA`, layout vertikal `spaceBetween` memisahkan Header Brand + Search ($36\text{px}$) + Navigation Stack (8 menu links, tinggi $34\text{px}$ dengan active state obsidian gradient `#525252` $\rightarrow$ `#0A0A0A`) dari User Shift Profile Dock ($62\text{px}$) di bagian paling bawah.
    - **Flexible Main Canvas (`1fr`):** Analytics dashboard atau dish catalog dengan $24\text{px}$ outer padding dan $16\text{px}$ grid gaps.
  - **Counter POS Mode:** Split workspace featuring a flexible left catalog (`1fr`, responsive dish grid with `16px` gap) and a fixed **`400px`** right `Order Panel` inspector dock (`398px` inner frame + `1px` border each side, with `20px` horizontal padding yielding exactly **`358px`** content width).
  - **Standard 3-Zone Panel Layout Rhythm:**
    - **Header Zone (Fixed, ~129px):** Title row with order ID capsule chip (`#1042`), 3-way fulfilment segmented control (`Dine In`, `Pickup`, `Delivery`), and operational meta bar (`Table`, `Guests`, `Server`).
    - **Content Zone (Scrollable, flexible height):** KOT status banner (`36px`), items counter toolbar with `+ Add item`, and item rows list.
    - **Footer Zone (Sticky Bottom, ~263px):** Financial breakdown (subtotal/charges/tax), large total due display, secondary actions trio toolbar (`Hold`, `Split`, `Discount`), and prominent primary CTA (`52px`).
  - **Floor Plan Mode:** Full-canvas spatial map (`1px solid #E4E4E7`, `rounded-2xl`, white surface) paired with a collapsible `360px` right-hand `Inbox` notification drawer for live table requests.
- **Spacing Scale (`4px` base unit):** `4px` (`2xs`) for inline icon-text gaps, `8px` (`xs`) for compact button/badge padding, `12px` (`sm`) for card internal padding, `16px` (`md`) for standard grid gutters, `20px` (`lg`) and `24px` (`xl`) for panel containers.

## Elevation & Depth

JaMeja POS rejects heavy drop shadows and blurry glassmorphism in favor of **Tactile Specular Light** — creating physical separation through crisp borders, subtle vertical surface gradients, and 1px inner top highlights.

- **Level 0 (Canvas Well — `#F8F8FA`):** Recessed background used behind dashboard cards, segmented tab bars (`1st Floor / 2nd Floor / Rooftop`), and stepper controls.
- **Level 1 (Interactive Surface — `#FFFFFF`):** Flat white cards framed by a directional specular hairline border (Fav Border Styles: `#E4E4E7` linear fade from 100% top to 10% bottom) and micro ambient shadow (`0 1px 2px rgba(9, 9, 11, 0.04)`) to eliminate harsh outlines while preserving clean edge separation on bright screens.
- **Level 2 (Tactile Primary & Table Nodes):**
  - Primary CTA / Highlight buttons (`Charge $58.54`, etc.) use `linear-gradient(135deg, #525252 0%, #0A0A0A 100%)` (Stop 0%: `#525252`, Stop 100%: `#0A0A0A`) with top radial specular highlight stroke (`#FFFFFF` fading from 100% top-center to 10% bottom), solid `#FFFFFF` text, and solid `#FFFFFF` stroke icons.
  - Floor plan table nodes (`86px × 86px`) feature a directional semantic status stroke (fading 100% top to 10% bottom), an inner top specular glow (`inset 0 1px 0 rgba(255, 255, 255, 0.65)`), and a subtle status-tinted outer halo only when active or occupied.
- **Level 3 (Floating Tooltips & Popovers):** Chart tooltips (`August 2025 : $8,689.20`) use `#FFFFFF` with `0 8px 20px -4px rgba(9, 9, 11, 0.10)` and `1px solid #E4E4E7` — the only elevated floating layer in the system.

## Shapes

Corner radii follow a strict geometric progression so nested containers align concentrically (`outer_radius = inner_radius + padding`).

- **Micro (`6px` / `rounded.xs`):** Keyboard shortcut badges (`⌘K`, `ESC`), status legend checkboxes, and table chair bars around the perimeter of each table node.
- **Compact (`8px` / `rounded.sm`):** Active segmented tab button ($30\text{px}$ height), `+ Add item` header button ($28\text{px}$), secondary small buttons, and table action pills.
- **Standard (`10px` / `rounded.md`):** Fulfilment segmented control well ($36\text{px}$), Secondary actions toolbar (`Hold`, `Split`, `Discount` $36\text{px}$), KOT status banner ($36\text{px}$), and search input bars ($40\text{px}$).
- **Card (`12px` / `rounded.lg`):** Primary checkout CTA ($52\text{px}$), Menu dish cards ($229\times240\text{px}$), Order item thumbnail ($74\times74\text{px}$), and Inbox notification cards.
- **Spatial Node (`16px` / `rounded.xl` & `20px` / `rounded.2xl`):** Floor plan table squares ($86\times86\text{px}$ squircle with $16\text{px}$ radius) and main section containers ($20\text{px}$ radius).
- **Capsule (`9999px` / `rounded.full`):** Order ID chip (`#1042`), status badges (`In use`, `Calling`, `Popular`), category filter pills, and quantity stepper controls (`- 1 +`).

## Components

- **Floor Plan Table Object (`86px × 86px`):** Composed of a central `86px × 86px` rounded square (`16px` radius, `1.5px` semantic border, soft vertical gradient fill), surrounded by 4 external chair bars (`28px × 5px` on top/bottom, `5px × 28px` on left/right, `2px` gap from table body), a top-right overlapping status pill (`In use`, `Calling`, `Billed`, `Hold`, `19:30`), bold centered table ID (`T-1`), and seat count subtitle (`4 seats`).
- **Dish Grid Card (`229px × 240px`):** Full-bleed top food photography (`168px` height) with optional top-left `#FEF9C3` `• Popular` pill and bottom-right floating `32px × 32px` white circular `+` quick-add button, sitting above a clean white footer (`60px` height) displaying dish title left, category + prep time bottom-left (`Mains · 12 min`), and bold tabular price bottom-right (`$10.90`).
- **Fulfilment Segmented Control (`358px` width, `36px` height):**
  - **Well Frame (`13120`):** Height $36\text{px}$, `radius: 10px`, Fill `#F4F4F5`, Padding `[3, 3, 3, 3]`, Gap `3px`.
  - **Active Segment (`Segment Dine In`):** Width $115.33\text{px}$, Height $30\text{px}$, `radius: 8px`, Fill `#FFFFFF`, Directional Specular Border (`#E4E4E7` fading 100% top to 10% bottom), Text `#09090B` (600 weight).
  - **Inactive Segments (`Segment Pickup`, `Segment Delivery`):** Width $115.33\text{px}$, Height $30\text{px}$, `radius: 8px`, Fill transparent, Text `#64748B`.
- **Order Panel Item Row (`Item · Food - Panel` — `358px` width, `100px` height):**
  - **Container Frame (`4294970199`):** Lebar $358\text{px}$, Tinggi $100\text{px}$, Auto-layout horizontal, Padding `[12, 0, 12, 0]`, Gap $10\text{px}$, Alignment center.
  - **Food Thumbnail (`Thumb` — `4294970200`):** Dimensi $74\times74\text{px}$, `radius: 12px`, Fill gambar (`scale_mode: fill`), hairline outline border `rgba(0,0,0,0.06)` ($1\text{px}$).
  - **Metadata Stack (`Item Text` — `4294970201`):** Lebar $196\text{px}$, Tinggi $76\text{px}$, Auto-layout vertikal, Gap $3\text{px}$, Alignment center:
    - Judul menu: $14\text{px}$ SemiBold (`#09090B`).
    - Harga satuan: $14\text{px}$ Bold tabular (`#09090B`).
    - Modifier note: $12\text{px}$ Regular (`#64748B`, contoh: `Extra gravy · Less spice`).
  - **Item Controls Stack (`Item Controls` — `4294970209`):** Lebar $68\text{px}$, Tinggi $76\text{px}$, Auto-layout vertikal `spaceBetween`, Alignment kanan (`crossAlign: max`):
    - Top: Teks link `+ Add note` ($12\text{px}$, `#2563EB` atau `#64748B`).
    - Bottom: Stepper kapsul `- 1 +` ($24\text{px}$ height, `radius: 9999px`, Fill `#F4F4F6`, teks tabular).
- **Secondary Actions Toolbar (`358px` width, `36px` height):**
  - Container auto-layout horizontal dengan 3 tombol selebar $114.67\text{px}$ dan Gap $7\text{px}$:
    - `Action Hold`: Ikon `lucide/pause` ($12\times12\text{px}$) + Teks `"Hold"` ($14\text{px}$, `#0F172A`).
    - `Action Split`: Ikon `lucide/split` ($12\times12\text{px}$) + Teks `"Split"` ($14\text{px}$, `#0F172A`).
    - `Action Discount`: Ikon `lucide/percent` ($12\times12\text{px}$) + Teks `"Discount"` ($14\text{px}$, `#0F172A`).
    - Styling tiap tombol: Height $36\text{px}$, `radius: 10px`, Fill `#FFFFFF`, Directional Specular Border (`#E4E4E7` fading 100% top to 10% bottom).
- **KOT & Service Alert Strips (`358px` width, `36px` height):**
  - Height $36\text{px}$, `radius: 10px`, Fill `#F1F5F9`, Padding `[0, 10, 0, 10]`, Gap $7\text{px}$.
  - Ikon `lucide/chef-hat` ($14\times14\text{px}$) + Teks status `"Not sent to kitchen yet"` (`#0F172A`) + Hint `"Prints on charge"` (`#64748B`).
- **Checkout Footer & Primary CTA Block (`358px` width, `263px` total height):**
  - **Summary Breakdown (`13249`):** Height $57\text{px}$, Gap $6\text{px}$. Row Subtotal, Service charge (3%), dan Tax (5%) dengan label kiri `#64748B` dan angka kanan tabular `#0F172A`.
  - **Total Row (`13259`):** Height $56\text{px}$, Padding `[9, 0, 1, 0]`. Kiri: Label `"Total due"` di atas jumlah besar `"$58.54"` ($30\text{px}$ display bold). Kanan: Subteks `"incl. tax"` (`#64748B`).
  - **Primary Transaction CTA (`13283`):**
    - Height: **$52\text{px}$**, `radius: 12px`, Gap $8\text{px}$, Auto-layout horizontal center.
    - Fill: `linear-gradient(135deg, #525252 0%, #0A0A0A 100%)`.
    - Stroke: Top radial specular highlight (`#FFFFFF` fading from 100% top to 10% bottom).
    - Ikon `lucide/credit-card` ($17\times17\text{px}$, stroke `#FFFFFF`) + Teks `"Charge $58.54"` ($18\text{px}$ Bold solid `#FFFFFF`).
- **Inbox Notification Card:** Semantic-bordered card (`#BFDBFE` blue for table open, `#FECDD3` rose for waiter call, `#FDE68A` amber for incoming self-order, `#DDD6FE` purple for bill request) containing a table badge (`T-06`), category title (`Buka Meja`), relative timestamp (`Baru saja`), plain-language description, and compact primary/secondary action buttons (`Sapa Meja ↵`, `Buka Meja`).
- **Sidebar Navigation Dock (figcraft://node/4294972483 — `240px` width, `1024px` height):**
  - **Container Frame:** Lebar $240\text{px}$, Tinggi $1024\text{px}$, Fill `#FAFAFA` (Zinc-50 low glare), Auto-layout vertikal dengan `mainAlign: "spaceBetween"`.
  - **Top Navigation Zone (`Group 9` — Height $476\text{px}$, Padding `[19, 0, 32, 0]`, Gap $16\text{px}$):**
    - **Brand Block (`Brand`):** Height $31\text{px}$, Padding `[0, 14, 0, 14]`, Gap $10\text{px}$. Logo $30\times30\text{px}$ (`radius: 8px`) berpasangan dengan Teks Brand: `"JaMeja"` ($14\text{px}$ Bold `#09090B`) dan Subtitle `"Denah Meja"` ($10.5\text{px}$ `#71717A`).
    - **Search Box (`Search`):** Height $36\text{px}$, Width $212\text{px}$, `radius: 10px`, Fill `#F4F4F5`, Directional Specular Border (`#ECEDF0` fading 100% top to 10% bottom), Padding `[0, 10, 0, 10]`. Menampilkan search icon + placeholder di kiri, dan shortcut pill `⌘K` di kanan.
    - **Section Title:** `"WORKSPACE"` ($11\text{px}$ Bold uppercase, warna netral `#71717A`).
    - **Navigation Stack (`Nav Items` — 8 Menu Links, Width $212\text{px}$, Gap $4\text{px}$):**
      - **Active State (`Nav · Dashboard`):** Height $34\text{px}$, `radius: 9px` (optical ~8–10px), Padding `[0, 10, 0, 10]`, Gap $10\text{px}$. Fill menggunakan **Obsidian Tactile Gradient** (`#525252` $\rightarrow$ `#0A0A0A`), Ikon $15\times15\text{px}$ stroke `#FFFFFF`, Teks $14\text{px}$ solid `#FFFFFF`.
      - **Inactive State (`POS`, `Tables`, `Orders`, `Kitchen Display`, `Inventory`, `Reports`, `Settings`):** Height $34\text{px}$, `radius: 9px`, Padding `[0, 10, 0, 10]`, Gap $10\text{px}$. Fill transparan, Teks slate gelap `#4D4D57` ($14\text{px}$), Ikon $15\times15\text{px}$ stroke muted `#71717A`.
  - **Bottom Session User Dock (`User` — Height $62\text{px}$, Padding `[10, 10, 12, 10]`):**
    - Row horizontal ($220\times40\text{px}$, Gap $9\text{px}$, Alignment center):
      - Avatar: $26\times26\text{px}$ (`radius: 999px`, Fill `#18181B`).
      - Info Kasir: Nama `"Ana R."` ($12.5\text{px}$ SemiBold `#09090B`) di atas Role `"Shift · Counter"` ($10.5\text{px}$ `#71717A`).
      - Tombol Logout: Ikon `lucide/log-out` ($14\times14\text{px}$) di sisi kanan untuk mengakhiri sesi/shift.

## General Design System Principles (Tactile Operational Standards)

Prinsip umum ini berlaku secara universal di seluruh view dan komponen JaMeja POS:

### 1. Skala Ergonomi Tombol & Target Sentuh (4-Tier Touch Scale)

1. **Tier 1 — Prominent Transaction Commitment ($52\text{px}$)**:
   - Penggunaan: Primary CTA kasir (`Charge $...`), Checkout payment, konfirmasi transaksi irreversible.
   - Karakter: `radius: 12px`, tactile dark gradient `#525252` $\rightarrow$ `#0A0A0A`, teks putih solid.
2. **Tier 2 — Standard Action Button ($44\text{px}$)**:
   - Penggunaan: Tombol aksi utama non-checkout, tombol navigasi mobile web pelanggan, target sentuh standar WCAG AA ($\ge 44\text{px}$).
   - Karakter: `radius: 10px`, padding `px-4` atau `px-5`.
3. **Tier 3 — Secondary & Toolbar Button ($36\text{px}$)**:
   - Penggunaan: Toolbar multi-opsi (`Hold`, `Split`, `Discount`), tab segment filter, tombol aksi dialog modal.
   - Karakter: `radius: 8px`–`10px`, surface putih `#FFFFFF`, hairline border `#E4E4E7`.
4. **Tier 4 — Micro & Quick Control ($24\text{px}$–$28\text{px}$)**:
   - Penggunaan: Stepper kapsul `- 1 +`, tombol `+ Add item` di header row, pill Order ID chip.
   - Karakter: Compact, `radius: 6px`–`8px` atau capsule `9999px`.

### 2. Rumus Sudut Konsentris (Nested Concentric Radii)

Agar elemen di dalam container terlihat presisi dan menyatu:
$$R_{\text{inner}} = R_{\text{outer}} - \text{Padding}$$

- _Contoh Segmented Control_: Outer well radius $10\text{px}$ dengan padding $3\text{px} \rightarrow$ inner active segment radius $8\text{px}$ ($10 - 3 \approx 8\text{px}$ optical match).
- _Contoh Item Row_: Card padding $12\text{px} \rightarrow$ thumbnail radius $12\text{px}$.

### 3. Presisi Tabular & Format Moneter

- Semua angka nominal uang, timer order, persentase pajak/service, dan kuantitas stepper **WAJIB menggunakan `tabular-nums`**.
- Tiap baris biaya tambahan (Tax, Service) **wajib menyertakan persentasenya** di label: misal `Service charge (3%)`, `Tax (5%)`.

### 4. Quiet Chrome & Fungsionalitas Telemetri

- Chrome (sidebar, header, separator, border) menggunakan netral monokrom (`#09090B`, `#71717A`, `#E4E4E7`, `#F8F8FA`).
- Warna kromatik cerah dilarang dipakai sebagai dekorasi; warna kromatik murni sebagai penanda status operasional meja dan tiket dapur.

## Do's and Don'ts

- **DO:** Reserve high-saturation colors strictly for functional table states, kitchen alerts, and financial deltas so staff can scan a 14-table floor plan in under one second.
- **DO:** Enable `tabular-nums` (`font-variant-numeric: tabular-nums`) on all currency amounts, seat capacities, order timers, and quantity steppers.
- **DO:** Maintain directional specular gradient borders (Fav Border Styles: `#E4E4E7` fading 100% top to 10% bottom) on all white cards and inputs placed over the `#F8F8FA` canvas — avoiding harsh black borders to prevent visual fatigue.
- **DO:** Keep primary transaction CTAs in high-contrast obsidian gradient (`#525252` to `#0A0A0A`) with top radial specular highlight stroke so they never visually collide with multi-colored table status badges.
- **DON'T (Anti-Slop Rule):** Never use harsh solid black borders (`#09090B`), loud flashy colors, or thick high-contrast outlines for standard cards, inputs, and panels; always soften borders using directional top-light gradients matching the target color (100% top -> 10% bottom). Solid/harsh borders are strictly reserved for P0 urgent alerts or critical highlights.
- **DON'T (Anti-Slop Rule):** Never apply blue-to-purple AI gradients, neon dark-mode glows, or decorative background dot grids to the POS workspace.
- **DON'T (Anti-Slop Rule):** Never apply `backdrop-filter: blur()` across multiple cards, sidebars, and rows simultaneously; keep surfaces solid and matte for 60fps performance on POS tablets.
- **DON'T (Anti-Slop Rule):** Never invent unlabelled customer data or decorative pulsing dots; every status dot (`Calling`, `Preparing`, `Served`) must map to a real operational event.
