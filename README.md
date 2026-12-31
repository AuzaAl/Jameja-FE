# JaMeja — Frontend (Jameja-FE)

POS restoran **dine-in** + **QR table ordering**. Konsep inti:

> **1 meja = 1 Table Session = banyak order = 1 tagihan.** Bayar di akhir (kasir atau self-QRIS).

Repo ini **terpisah** dari backend (`Jameja-BE`, Laravel) — bukan monorepo.

---

## Stack

| Area        | Teknologi                                                |
| ----------- | -------------------------------------------------------- |
| Framework   | **Next.js 16** (App Router, Turbopack)                   |
| Bahasa      | TypeScript (strict)                                      |
| Styling     | **Tailwind CSS 4** + **shadcn/ui** (base Radix)          |
| Data server | **TanStack Query v5** (+ persist untuk offline)          |
| UI state    | **Zustand** (hanya tampilan)                             |
| Form        | React Hook Form + Zod                                    |
| HTTP        | Axios (Sanctum SPA cookie auth)                          |
| Realtime    | Laravel Echo + Pusher protocol → Reverb                  |
| Tipe API    | openapi-typescript (dari Scramble)                       |
| Error       | Sentry                                                   |
| Test        | Vitest + Testing Library · Playwright                    |
| Quality     | ESLint · Prettier · husky · lint-staged · GitHub Actions |

### Pembagian state (penting!)

- **TanStack Query** = data dari server (menu, order, meja, bill) → **~90%**
- **Zustand** = state tampilan saja (modal, tab, filter, meja terpilih) → **~10%**

> ⚠️ **Jangan** taruh keranjang bersama di Zustand. Keranjang adalah bagian dari
> Table Session = milik server. Kalau di Zustand, pelanggan A tambah item,
> pelanggan B & kasir tidak melihat → sinkronisasi hancur. Lihat `STACK.md`.

---

## Prasyarat

- **Node.js 24+**
- **pnpm 10+** (`corepack enable` atau `npm i -g pnpm`)
- Backend `Jameja-BE` berjalan di `http://localhost:8000` (opsional untuk mulai ngoding UI)

---

## Setup

```bash
# 1. Install dependency
pnpm install

# 2. Siapkan environment
cp .env.example .env.local     # Windows: Copy-Item .env.example .env.local

# 3. Jalankan dev server (Turbopack)
pnpm dev
```

Buka <http://localhost:3000> — halaman beranda menautkan ke tiap grup device.

---

## Perintah

| Perintah             | Fungsi                               |
| -------------------- | ------------------------------------ |
| `pnpm dev`           | Dev server (Turbopack)               |
| `pnpm build`         | Build produksi                       |
| `pnpm start`         | Jalankan hasil build                 |
| `pnpm lint`          | ESLint                               |
| `pnpm lint:fix`      | ESLint + autofix                     |
| `pnpm format`        | Prettier (tulis)                     |
| `pnpm format:check`  | Prettier (cek saja, dipakai CI)      |
| `pnpm typecheck`     | `tsc --noEmit`                       |
| `pnpm test`          | Vitest (watch)                       |
| `pnpm test:run`      | Vitest sekali jalan                  |
| `pnpm test:coverage` | Vitest + coverage                    |
| `pnpm test:e2e`      | Playwright E2E                       |
| `pnpm api:types`     | Regenerate tipe dari OpenAPI backend |

---

## Struktur route (route group per device)

| Grup         | Device            | Route                                                                       |
| ------------ | ----------------- | --------------------------------------------------------------------------- |
| `(customer)` | HP portrait       | `/m/{outletSlug}/{tableCode}/menu · cart · status · bill · bayar · panggil` |
| `(staff)`    | Desktop + Tablet  | `/pos/*` (kasir) · `/waiter/*` (pelayan)                                    |
| `(kds)`      | Display landscape | `/kitchen · /kitchen/preparing · /kitchen/ready`                            |
| `(auth)`     | Desktop + Tablet  | `/auth/login · pin · outlet · lupa-password · ganti-password`               |
| `(admin)`    | Desktop           | `/admin · menu · meja · user · pembayaran · laporan · settings/*`           |
| `(system)`   | Semua             | `/error/403 · 404 · offline · qr-expired · loading`                         |

Peta lengkap: `../struktur-route.html`.

---

## Struktur folder

```
src/
├── app/
│   ├── (customer)/        # layout pelanggan (HP)
│   ├── (staff)/           # kasir + waiter
│   ├── (kds)/             # dapur/bar (dark, layar besar)
│   ├── (auth)/            # login & akses staff
│   ├── (admin)/           # panel manajemen
│   ├── (system)/          # error / offline / loading
│   ├── providers/         # QueryProvider, Providers (root)
│   ├── layout.tsx         # root layout
│   ├── error.tsx          # error boundary
│   └── global-error.tsx   # fatal error (render <html> sendiri)
├── components/
│   ├── ui/                # komponen shadcn (generated)
│   ├── status-badge.tsx   # badge status order/bayar/meja
│   └── page-placeholder.tsx
├── config/env.ts          # validasi env (Zod)
├── features/              # per-domain: api.ts, hooks.ts, komponen
│   └── auth/
├── lib/
│   ├── api-client.ts      # axios + Sanctum + 401/403
│   ├── echo.ts            # Laravel Echo / Reverb
│   ├── constants.ts       # state machine, role, label
│   ├── query-keys.ts      # key cache TanStack Query
│   └── utils.ts
├── stores/ui-store.ts     # Zustand (UI saja)
├── types/                 # api.ts, api.generated.ts, env.d.ts
├── proxy.ts               # proteksi route (Next 16: middleware→proxy)
└── instrumentation*.ts    # Sentry
```

---

## Environment

Semua variabel ada di `.env.example`. Hanya yang berawalan `NEXT_PUBLIC_` yang
sampai ke browser. Variabel divalidasi saat startup oleh `src/config/env.ts`
(gagal cepat di development, degrade di production).

| Variabel                              | Contoh                             | Catatan              |
| ------------------------------------- | ---------------------------------- | -------------------- |
| `NEXT_PUBLIC_API_URL`                 | `http://localhost:8000`            | Origin Laravel       |
| `NEXT_PUBLIC_API_PREFIX`              | `/api`                             | Prefix route API     |
| `NEXT_PUBLIC_SANCTUM_CSRF_PATH`       | `/sanctum/csrf-cookie`             | Bootstrap CSRF       |
| `NEXT_PUBLIC_REVERB_APP_KEY`          | `jameja-local-key`                 | Harus sama dengan BE |
| `NEXT_PUBLIC_REVERB_HOST/PORT/SCHEME` | `localhost` / `8080` / `http`      | WebSocket            |
| `NEXT_PUBLIC_BROADCAST_AUTH_ENDPOINT` | `/broadcasting/auth`               | Channel private      |
| `NEXT_PUBLIC_SENTRY_DSN`              | _(kosong)_                         | Kosong = Sentry mati |
| `NEXT_PUBLIC_APP_NAME` / `APP_URL`    | `JaMeja` / `http://localhost:3000` | Metadata             |

---

## Auth (Sanctum SPA)

```
1. GET  /sanctum/csrf-cookie   → set cookie XSRF-TOKEN
2. POST /api/auth/login        → set cookie session (httpOnly) / token
3. GET  /api/auth/me           → user + role + outlet
4. POST /api/auth/logout       → hapus session
```

- Semua request pakai `withCredentials: true` (cookie tidak menyentuh `localStorage`).
- `401` → redirect `/auth/login`; `403` → `/error/403` (lihat `lib/api-client.ts`).
- Tablet waiter & KDS pakai **device token** (Bearer), bukan cookie.
- `src/proxy.ts` hanya **optimasi redirect**, bukan batas keamanan — otorisasi
  sesungguhnya ada di backend.

---

## Aturan branch & commit

- Branch: `main` (produksi, diproteksi) · `develop` (integrasi) · `feature/*` · `fix/*`
- Commit: [Conventional Commits](https://www.conventionalcommits.org/)
  - `feat(pos): table view grid dengan warna status`
  - `fix(auth): perbaiki redirect setelah PIN login`
  - `chore(deps): bump next ke 16.3.8`
- **pre-commit**: lint-staged (ESLint + Prettier pada file berubah)
- **pre-push**: typecheck
- **CI**: format → lint → typecheck → test → build. Gagal = tidak boleh merge.

---

## Definition of Done

1. Kode sudah di-review.
2. CI hijau (format, lint, typecheck, test, build).
3. Ada test untuk fitur baru.
4. Tidak ada error baru di Sentry.

---

## Menghubungkan tipe dari backend

Setelah `Jameja-BE` jalan (Scramble menyediakan OpenAPI):

```bash
pnpm api:types      # atau: OPENAPI_URL=http://localhost:8000/docs/api.json pnpm api:types
```

Hasilnya: `src/types/api.generated.ts` (gitignored — selalu di-generate ulang).

---

## Referensi

- `../STACK.md` — keputusan stack
- `../CHEAT-SHEET-UI.md` — identitas, 5 grup device, daftar layar
- `../SESI-BRAINSTORM-UI.md` — detail desain
- `../struktur-route.html` — peta route lengkap
