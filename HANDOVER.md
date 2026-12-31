# JaMeja — Production Handover Runbook

Dokumen ringkas untuk senior programmer yang mengambil alih operasional & deployment **JaMeja** (POS restoran dine-in + QR table ordering multi-outlet).

---

## 1. Struktur Repositori

Workspace ini terdiri dari **dua repo Git terpisah** (bukan monorepo):

- **`Jameja-BE/`** — Laravel 13 (PHP 8.5), PostgreSQL 18, Redis 8, Sanctum, Spatie Permission & Activitylog, Reverb (WebSocket), Horizon (Queue), Pulse (Monitoring), Midtrans QRIS.
- **`Jameja-FE/`** — Next.js 16 (App Router, Turbopack), React 19, TypeScript strict, TanStack Query v5, Zustand (UI state saja), Laravel Echo (`pusher-js`), Sentry.
- **`Jameja-Vault/`** — Dokumentasi kontrak BE-FE (`03-Contracts-Integration/BE-FE-Mismatch-Matrix.md`, `Reverb-Channels-Events.md`) dan panduan QA manual.

> **Cleanup sebelum arsip/transfer:** Jangan ikutkan `setup.zip` (110 MB) dan `.tmp-cdp/` di root workspace, serta `Jameja-FE/AGENTS.md` & `CLAUDE.md` (file lokal hasil generate `next dev`).

---

## 2. Arsitektur Produksi (4 Proses Wajib Backend)

Backend membutuhkan **4 proses berjalan bersamaan** (template tersedia di `Jameja-BE/docker-compose.prod.yml` + `Jameja-BE/Dockerfile.prod`):

| Proses      | Command                                                   | Fungsi                                                                                                 |
| ----------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `app`       | `frankenphp php-server --root=/app/public --listen=:8000` | HTTP API & Sanctum auth                                                                                |
| `horizon`   | `php artisan horizon`                                     | Queue worker (`realtime`, `printing`, `default`)                                                       |
| `reverb`    | `php artisan reverb:start --host=0.0.0.0 --port=8080`     | WebSocket server untuk POS, KDS/BDS, Waiter, QR                                                        |
| `scheduler` | `php artisan schedule:work`                               | Cron 1-menitan (`ExpirePendingQrisPaymentsJob`, `CheckOperationalAlertsJob`) & digest harian (`22:30`) |

Frontend (`Jameja-FE/Dockerfile`) di-build dalam mode `output: "standalone"` (atau deploy langsung ke Vercel).

---

## 3. Checklist Environment Produksi

### Backend (`Jameja-BE/.env`)

- `APP_ENV=production`, `APP_DEBUG=false`, `APP_TIMEZONE=Asia/Jakarta`
- `TRUSTED_PROXIES=<CIDR/IP reverse proxy>` (wajib agar rate limit & HTTPS detection akurat)
- `DB_CONNECTION=pgsql`, `CACHE_STORE=redis`, `SESSION_DRIVER=redis`, `QUEUE_CONNECTION=redis`
- `SESSION_SECURE_COOKIE=true`, `SANCTUM_STATEFUL_DOMAINS=<domain FE & API>`
- `FRONTEND_URL=https://<domain-fe>`, `CORS_ALLOWED_ORIGINS=` (tambahan origin jika ada)
- `REVERB_ALLOWED_ORIGINS=https://<domain-fe>`, `REVERB_APP_RATE_LIMITING_ENABLED=true`, `REVERB_SCHEME=https`
- `MIDTRANS_IS_PRODUCTION=true`, `MIDTRANS_CLIENT_KEY`, `MIDTRANS_SERVER_KEY`
  - Daftarkan webhook di dashboard Midtrans ke: `https://<domain-api>/api/webhooks/payment`
- `QR_BASE_URL=https://<domain-fe>/m`
- `SCRAMBLE_ENABLED=false`, `TELESCOPE_ENABLED=false`
- **Database seed awal produksi (tanpa akun demo `@jameja.test`):**
  ```bash
  ADMIN_EMAIL=admin@domain-anda.com ADMIN_PASSWORD='<min-12-char>' \
    php artisan db:seed --class=ProductionSeeder --force
  ```
- **Health check & Monitoring:**
  - `GET /api/health` mengecek koneksi PostgreSQL + Redis (`200 OK` atau `503`).
  - `/horizon` dan `/pulse` hanya dapat diakses user dengan role `admin`.
  - Log aplikasi menggunakan format JSON terstruktur dengan `X-Request-ID`. (Opsional: install `sentry/sentry-laravel` jika tim ops memakai Sentry untuk backend.)

### Frontend (`Jameja-FE`)

- Semua variabel `NEXT_PUBLIC_*` di-inline saat **build time** (divalidasi fail-fast oleh `src/config/env.ts`).
- Pastikan `NEXT_PUBLIC_REVERB_APP_KEY` sama persis dengan `REVERB_APP_KEY` di backend.
- Isi `NEXT_PUBLIC_SENTRY_DSN` untuk mengaktifkan error tracking FE.

---

## 4. Quality Gates & Verifikasi

### Backend (`Jameja-BE` — via Docker PHP 8.5)

```powershell
cd Jameja-BE
.\scripts\docker-dev.ps1 format    # Pint
.\scripts\docker-dev.ps1 analyse   # Larastan (PHPStan level 6)
.\scripts\docker-dev.ps1 test      # Pest feature & unit tests
```

### Frontend (`Jameja-FE`)

```powershell
cd Jameja-FE
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test:run
pnpm build
# Full-stack E2E (butuh Docker BE hidup di localhost:8000):
pnpm test:e2e
```

---

## 5. Catatan Teknis & Backlog Maintenance (Non-Blocker)

- **Active `shortcut:` di kode:**
  - `Jameja-FE/src/features/customer/components/payment-success-view.tsx:L270` — tombol rating/ulasan pelanggan setelah bayar masih client-only sampai endpoint review backend ditambahkan.
- **Kandidat refactor bertahap (ditunda demi stabilitas handover):**
  - 3 komponen FE >1.000 baris: `admin-promo-view.tsx`, `pos-transfer-merge-modal.tsx`, `pos-payment-modal.tsx`.
  - 2 service BE padat: `PaymentService.php` (898 baris) & `TableSessionService.php` (698 baris).
- **Backup DB:** Tambahkan cron `pg_dump` harian ke object storage (S3/R2) pada host produksi.
