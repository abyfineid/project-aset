# Rencana Implementasi End-to-End SIM Aset UNUGHA Cilacap (GitHub → Vercel + PostgreSQL Eksternal → Production)

> **Dokumen Acuan:**
> - [Desain_Sistem_Manajemen_Aset_UNUGHA_Cilacap.docx](../../Desain_Sistem_Manajemen_Aset_UNUGHA_Cilacap.docx) (`SIMASET-UNUGHA-DES-001`, v1.0)
> - [Task_Plan_SIM_Aset_UNUGHA_Vercel_Supabase.md](../../Task_Plan_SIM_Aset_UNUGHA_Vercel_Supabase.md) (`SIMASET-UNUGHA-PLAN-001`, v1.1 — diadaptasi via ADR ke PostgreSQL Eksternal)
>
> **Target Repository GitHub:** `https://github.com/abyfineid/project-aset.git`  
> **Pembaruan Arsitektur:** Migrasi komponen database dari Supabase ke **PostgreSQL Eksternal (DBaaS Jakarta, pooler port 6432)**  
> **Tanggal Pembaruan:** 27 November 2026

---

## Catatan Keamanan Wajib (Kredensial GitHub & Database)

1. **Kredensial Database (`DATABASE_URL`) adalah SECRET penuh.** Jangan pernah menulis username, password, atau connection string asli ke dalam kode sumber, dokumentasi, commit Git, log, maupun variabel `NEXT_PUBLIC_*`.
2. **Rotasi Password:** Jika connection string asli pernah dikirim melalui chat atau media teks biasa, **segera rotasi/ganti password** pada panel penyedia database sebelum dipakai untuk lingkungan *Staging* atau *Production*.
3. **Penyimpanan Aman:**
   - **Lokal:** simpan hanya di `.env.local` (wajib tercantum di `.gitignore`).
   - **Vercel:** simpan di **Environment Variables** dengan tipe **Secret** (`--type secret`), terpisah antara `Preview` dan `Production`.
   - **GitHub:** autentikasi push memakai Git Credential Manager/SSH; secrets CI ditaruh di **GitHub Repository Secrets**.

---

## Ringkasan Kesiapan Lingkungan Lokal (Terverifikasi)

- **Terpasang:** `git 2.37.0`, `node v22.19.0`, `npm 8.19.1`, `Vercel CLI 66.2.0`, `GitHub CLI (gh) 2.78.0`.
- **Catatan:** Paket database/ORM (`pg`, `drizzle-orm`, `drizzle-kit` atau `prisma`), auth (`better-auth`), dan storage (`@vercel/blob`) akan diinstal melalui `npm` pada Tahap 1.

---

## Dampak Perubahan Database: Dari Supabase → PostgreSQL Eksternal

Karena tidak lagi menggunakan platform terintegrasi Supabase, tiga komponen pendamping berikut **wajib ditentukan penggantinya** (akan dicatat sebagai ADR di `DES-01`):

| Komponen | Sebelumnya (Task Plan v1.1) | Pengganti Baseline Baru (Vercel + PostgreSQL) | Alasan & Guardrail |
|---|---|---|---|
| **Database** | Supabase Managed Postgres | **PostgreSQL Eksternal** (DBaaS Jakarta, pooler port `6432`) | Gunakan **2 database terpisah** (Non-Prod/Preview vs Production). Cek ketersediaan `sslmode=require` & port direct (`5432`) untuk migrasi DDL. |
| **ORM & Migrasi** | Supabase CLI + `supabase-js` | **Drizzle ORM + `pg` (`node-postgres`)** + `drizzle-kit` (atau Prisma ORM) | Semua perubahan skema dikelola sebagai migration SQL di Git; wajib kompatibel dengan transaction pooler (`port 6432`). |
| **Autentikasi** | Supabase Auth (`@supabase/ssr`) | **Better Auth (`better-auth`)** terhubung ke PostgreSQL (atau Clerk Marketplace) | Tabel user/session/account hidup langsung di database Postgres Anda; proteksi route via `proxy.ts`/`middleware.ts` + validasi sesi di server. |
| **File Storage** | Supabase Storage (Private Bucket) | **Vercel Blob (`access: 'private'`)** + `@vercel/blob/client` (atau S3/R2 privat) | Foto/BAST/faktur **tidak** disimpan sebagai BLOB di Postgres. File > 4,5 MB wajib client direct upload. Backup objek tetap terpisah dari backup Postgres. |
| **Scheduled Jobs** | Supabase Cron + Edge Functions | **Vercel Schedules** (`schedules` di `vercel.ts`/`vercel.json` atau `@vercel/schedules`) | Untuk pengingat garansi/servis (`FR-13`) dan notifikasi (`FR-22`) secara idempotent. |
| **Otorisasi & RBAC** | Supabase RLS + Data API | **Server-side RBAC + Unit/Location Scope Middleware** di Next.js (plus opsi Postgres RLS via transaction context) | Karena tidak ada Data API publik ke Postgres, seluruh akses melalui Server Actions / Route Handlers terautentikasi + unit/integration tests negatif. |
| **Region Vercel** | Mengikuti region Supabase | **Singapore (`sin1`)** + Runtime **Node.js (Fluid Compute)** | Dekat dengan server database Jakarta (`jkt-001`) untuk latensi rendah; hindari Edge runtime. |

---

## Peta Tahapan Implementasi (Tahap 0 – Tahap 10)

```text
[Tahap 0: Governance, Rotasi Secret, & DEC-01..13 + ADR Revisi Stack] (M1-M2) ──► G0, G1
        │
        ▼
[Tahap 1: Inisialisasi GitHub Repo (abyfineid/project-aset) & Next.js + Drizzle] (M3)
        │
        ▼
[Tahap 2: Provisioning Vercel, 2 DB Postgres (Dev/Prod), Private Blob, Env Vars] (M3-M4) ──► G2
        │
        ▼
[Tahap 3: Skema DB (15 Entitas), Audit Trail, Better Auth, RBAC, Private Storage, CI] (M3-M4) ──► G3
        │
        ▼
[Tahap 4: Modul Inti Aset (Master, Register, Kode/QR, Dokumen, Mutasi)] (M4-M6) ──► G4
        │
        ▼
[Tahap 5: Transaksi Operasional, Opname, Laporan, Ekspor, Vercel Schedules] (M7-M8) ──► G5
        │
        ▼
[Tahap 6: Migrasi Data Lama & Rekonsiliasi ke Database Non-Production] (M8-M9) ──► G6
        │
        ▼
[Tahap 7: SIT, Uji Keamanan/RBAC, Load Test, & Restore Drill DB + Blob Terpisah] (M9-M10) ──► G7
        │
        ▼
[Tahap 8: UAT pada Vercel Preview, Pilot, Pelatihan, Cutover Rehearsal] (M10-M11) ──► G8
        │
        ▼
[Tahap 9: Migrasi Schema Prod, Final Data Import, Staged Deploy, Smoke Test, GO/NO-GO] (M12) ──► G9
        │
        ▼
[Tahap 10: Hypercare 2 Minggu, Monitoring, Handover & BAST] (M13-M14) ──► G10
```

---

## Detail Langkah per Tahap

### Tahap 0 — Governance, Keamanan Kredensial, & Penutupan Keputusan (`M1–M2`)
- [ ] **0.1 Rotasi & Pemisahan Database:**
  - Ganti password kredensial Postgres yang sudah sempat dibagikan.
  - Verifikasi ke penyedia DBaaS: apakah tersedia **2 database/instance terpisah** (untuk `Preview/UAT` dan `Production`), apakah **SSL/TLS wajib**, dan apakah ada **direct port (`5432`)** selain pooler `6432` untuk menjalankan DDL migration.
- [ ] **0.2 Kepemilikan Akun Institusional:** Pastikan Vercel Team dan akses repository `https://github.com/abyfineid/project-aset.git` memiliki minimal 2 admin dari UNUGHA.
- [ ] **0.3 Tutup `DEC-01` s.d. `DEC-13` + ADR Revisi Stack (`DES-01`):**
  - Dokumentasikan penggantian stack dari Supabase ke **PostgreSQL Eksternal + Better Auth + Vercel Blob (Private) + Drizzle ORM** agar selaras antara Dokumen Desain dan Task Plan.
  - Kunci keputusan bisnis: klasifikasi aset (`DEC-01`), format kode unik (`DEC-03`), matriks RBAC 8 peran termasuk *Pengguna Peminjam* (`DEC-05`), penyusutan (`DEC-06`), modul permintaan kebutuhan (`DEC-13`), serta kebutuhan offline opname (`OPS-05`).

### Tahap 1 — Inisialisasi GitHub Repository & Struktur Next.js (`M3`)
- [ ] **1.1 Inisialisasi Git Lokal & Remote:**
  ```powershell
  git init
  git branch -M main
  git remote add origin https://github.com/abyfineid/project-aset.git
  ```
  - Buat `.gitignore` ketat sebelum commit pertama (blokir `.env`, `.env.local`, `.env.*.local`, `.vercel`, `node_modules`, `.next`, file backup/dump SQL berisi data real).
- [ ] **1.2 Struktur Proyek Next.js App Router + TypeScript:**
  ```text
  ├── .github/workflows/       # CI: lint, typecheck, unit/integration tests, migration check, build
  ├── docs/                    # Desain, Task Plan, ADR, Runbook
  ├── drizzle/                 # Migration SQL terkendali di Git (drizzle-kit)
  ├── src/
  │   ├── app/                 # App Router pages, /api/auth/[...all], /api/health, /api/upload
  │   ├── components/          # UI shell, form, tabel, QR scanner
  │   ├── db/
  │   │   ├── index.ts         # Pool connection (konfigurasi pooler port 6432 & SSL)
  │   │   └── schema/          # Definisi 15 entitas inti + tabel auth
  │   ├── lib/
  │   │   ├── auth.ts          # Konfigurasi Better Auth (server)
  │   │   ├── auth-client.ts   # Client auth helper
  │   │   ├── rbac.ts          # Guard role & lingkup unit/lokasi server-side
  │   │   ├── storage.ts       # Vercel Blob private helper (upload/get/presign)
  │   │   └── validation/      # Skema Zod bersama
  │   └── modules/             # Domain services: assets, transfers, maintenance, stocktakes, disposals, reports
  ├── tests/                   # Unit, RBAC negative tests, DB integration, Playwright E2E
  ├── vercel.ts                # Konfigurasi Vercel (region sin1, headers, schedules)
  └── .env.example             # Template nama env var (tanpa nilai rahasia)
  ```
- [ ] **1.3 Branch Protection:** Push `main` dan `develop`, lalu aktifkan proteksi branch `main` di GitHub (wajib PR + review + CI checks lulus).

### Tahap 2 — Provisioning Vercel, Database Terpisah, Storage, & Env Vars (`M3–M4`)
- [ ] **2.1 Hubungkan Repo ke Vercel & Link Lokal:**
  - Impor `abyfineid/project-aset` di Vercel Dashboard (`main` sebagai Production branch, Function Region `sin1` / Singapore).
  - Jalankan `vercel link` di direktori proyek (pastikan `.vercel/project.json` tetap ter-gitignore).
  - Aktifkan **Deployment Protection** pada **Preview** agar lingkungan UAT/Preview tidak terbuka publik.
- [ ] **2.2 Buat Private Storage Store di Vercel:**
  - Buat **2 Vercel Blob Private Stores** (atau bucket privat S3 terpisah) untuk `Preview/UAT` dan `Production`:
    ```powershell
    vercel blob create-store simaset-docs-preview --access private
    vercel blob create-store simaset-docs-prod --access private
    ```
- [ ] **2.3 Konfigurasi Environment Variables di Vercel:**
  Template `.env.example`:
  ```env
  DATABASE_URL=
  DIRECT_DATABASE_URL=
  BETTER_AUTH_SECRET=
  BETTER_AUTH_URL=
  BLOB_READ_WRITE_TOKEN=
  NEXT_PUBLIC_APP_URL=
  ```
  Aturan penempatan per environment di Vercel:
  - `DATABASE_URL` (**Secret**): URL pooler port `6432` (+ `?sslmode=require`), nilai berbeda untuk `preview` (DB Non-Prod) dan `production` (DB Prod).
  - `DIRECT_DATABASE_URL` (**Secret**, jika disediakan DBaaS pada port `5432`): khusus dipakai oleh skrip migrasi `drizzle-kit migrate` di CI/release window.
  - `BETTER_AUTH_SECRET` (**Secret**): hasil random 32+ byte (`node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`), berbeda antara `preview` dan `production`.
  - `BETTER_AUTH_URL`: set **hanya** untuk `production` (domain resmi kampus) dan `development` (`http://localhost:3000`); biarkan **kosong** di `preview` agar Better Auth otomatis mengenali host URL preview dinamis.
  - `BLOB_READ_WRITE_TOKEN` (**Secret**): terpisah antara store Preview dan store Production.
  - Tarik env development lokal lewat `vercel env pull .env.local --yes` (dan isi `DATABASE_URL` lokal/non-prod di `.env.local`).

### Tahap 3 — Fondasi Skema PostgreSQL, Auth, RBAC, Audit Trail, Storage, & CI (`M3–M4`)
- [ ] **3.1 Skema & Migrasi Database (`drizzle-kit`):**
  - Implementasikan 15 entitas desain (`org_units`, `locations`, `asset_categories`, `asset_types`, `vendors`, `funding_sources`, `user_profiles`, `user_roles`, `assets`, `asset_assignments`, `asset_transactions`, `approval_steps`, `maintenance_orders`, `stocktakes`, `stocktake_items`, `asset_financials`, `attachments`, `audit_logs`) + tabel `better-auth`.
  - Pastikan:
    - `UNIQUE(asset_code)` di level PostgreSQL.
    - Partial unique index pada `asset_assignments (asset_id) WHERE end_at IS NULL`.
    - Kolom `row_version` untuk mencegah *race condition* transaksi bersamaan.
    - Fungsi/transaksi SQL atomik (`db.transaction(...)`) untuk generator nomor urut kode aset dan perubahan status.
    - `audit_logs` bersifat *append-only* (mencatat timestamp UTC, tampilan `Asia/Jakarta`, aktor, aksi, before/after JSON, alasan, dan request ID).
  - **Konfigurasi Pooler Port `6432`:** Pada inisialisasi `pg.Pool` di `src/db/index.ts`, gunakan ukuran pool kecil yang aman untuk serverless (`max: 5` atau sesuai limit DBaaS, idle timeout singkat, `ssl` sesuai sertifikat penyedia) serta pastikan ORM/query kompatibel dengan PgBouncer transaction mode.
- [ ] **3.2 Auth & Server-Side RBAC:**
  - Mount Better Auth di `src/app/api/auth/[...all]/route.ts`, aktifkan `nextCookies()`, jalankan migrasi auth.
  - Gunakan `proxy.ts` (Next.js 16) / `middleware.ts` untuk gate awal session cookie, dan wajib verifikasi ulang `auth.api.getSession()` + cek **8 peran & scope unit/lokasi** di setiap Server Action dan Route Handler.
  - Tulis **negative integration tests** yang membuktikan user unit A gagal mengakses/mengubah aset unit B, auditor gagal melakukan mutasi, dan pengusul gagal menyetujui pengajuannya sendiri.
- [ ] **3.3 Private File Upload & Streaming:**
  - Gunakan `@vercel/blob/client` (`handleUploadUrl: '/api/upload'`) untuk upload langsung file/foto/BAST > 4,5 MB tanpa melewati body Vercel Function.
  - Untuk mengunduh dokumen, buat endpoint terotorisasi (`/api/attachments/[id]`) yang mengecek sesi & scope unit user terlebih dahulu sebelum memanggil `get(pathname, { access: 'private' })` dan mengalirkan stream.
- [ ] **3.4 CI Pipeline GitHub Actions (`.github/workflows/ci.yml`):**
  - Jalankan pada setiap PR: `npm ci`, `npm run lint`, `npm run typecheck`, `npm run test` (termasuk RBAC/transaction tests terhadap Postgres service container di GitHub Actions), secret scan, dan `npm run build`.
  - Aktifkan Vercel Deployment Checks agar deploy production menunggu seluruh status check GitHub Actions lulus.

### Tahap 4 & 5 — Pengembangan Modul Inti (`M4–M6`) & Transaksi Operasional (`M7–M8`)
- [ ] **Tahap 4 (`CORE-01..14`, Gate `G4`):** Master Organisasi, Lokasi, Kategori, Vendor/Sumber Dana, User/Role Admin, Registrasi + Draft + Kode Unik/QR, Dokumen Privat, Penerimaan + Aktivasi, Assignment History, Mutasi + Berita Acara, Pencarian, Detail Aset 5 Tab, dan Dashboard v1.
- [ ] **Tahap 5 (`OPS-01..15`, Gate `G5`):** Pemeliharaan (`FR-12`), Stock Opname + QR scan kamera/fallback manual (`FR-14`), Penyesuaian (`FR-15`), Penghapusan (`FR-17`), Laporan & Ekspor XLSX/CSV/PDF (`FR-20`, `FR-21` dengan pemrosesan chunked/async agar aman dari batas 4,5 MB & timeout), serta fitur `S` yang disepakati (Peminjaman `FR-11`, Pengingat & Notifikasi `FR-13`/`FR-22` via **Vercel Schedules**, Penyusutan `FR-16` bila disetujui Finance).

### Tahap 6 — Migrasi Data Lama (`M8–M9`, Gate `G6`)
- [ ] Jalankan seluruh profiling, pemetaan `legacy_code`, cleansing, dan staging import *idempotent* terhadap **database Non-Prod / Preview** terlebih dahulu. Rekonsiliasi jumlah baris per unit dan tangani data ambigu lewat *exception queue*.

### Tahap 7 & 8 — SIT, Security, Restore Drill, & UAT (`M9–M11`, Gate `G7` & `G8`)
- [ ] **SIT & E2E (`TST-01..09`):** Jalankan Playwright E2E ke URL Vercel Preview (gunakan `vercel env run` + `x-vercel-trusted-oidc-idp-token` agar tetap aman di balik Deployment Protection). Uji beban & verifikasi kompatibilitas pooler port `6432` di bawah konkurensi.
- [ ] **Backup & Restore Drill Terpisah (`TST-10`):**
  - Uji backup & restore **PostgreSQL Sumobase** (mis. `pg_dump` / snapshot DBaaS ke database uji kosong) dan ukur RPO/RTO aktual.
  - Uji backup & restore **objek Vercel Blob/S3** secara terpisah lalu rekonsiliasi checksum dan metadata pada tabel `attachments`.
- [ ] **UAT & Pilot (`UAT-01..10`):** Lakukan UAT 8 peran di Vercel Preview oleh key user pilot, pelatihan, finalisasi SOP, dan *rehearsal* cutover.

### Tahap 9 & 10 — Cutover Go-Live Production & Hypercare (`M12–M14`, Gate `G9` & `G10`)
- [ ] **Cutover Production (`PRD-01..10`):**
  1. Verifikasi Gate `G0–G8`, pastikan nol defect S1/S2.
  2. Feature freeze & tag rilis (`v1.0.0`) di GitHub (`main`).
  3. Ambil pre-cutover backup DB Production + Blob Store Production; bekukan spreadsheet lama.
  4. Jalankan schema migration pada DB Production (`DIRECT_DATABASE_URL` / port migration dalam change window).
  5. Jalankan final data migration + validasi integritas (`UNIQUE(asset_code)`, foreign keys, jumlah record).
  6. Deploy/promote build yang teruji ke Vercel Production (`vercel deploy --prod --skip-domain` → verifikasi via `vercel curl` → `vercel promote`), hubungkan custom domain UNUGHA + HTTPS/TLS.
  7. Jalankan Smoke Test Production lintas peran dan adakan rapat **GO/NO-GO**. Jika gagal kritis → jalankan `vercel rollback` + runbook pemulihan DB.
- [ ] **Hypercare 2 Minggu (`HYP-01..09`):** Monitoring `vercel logs`, pool koneksi DB (`6432`), kuota Blob/Functions, penyelesaian *migration exception*, rotasi secret pasca-cutover, knowledge transfer ke tim TI UNUGHA, dan penandatanganan BAST.

---

## Tindakan Mendesak Sebelum Memulai Tahap 1

1. **Rotasi password PostgreSQL** yang baru saja dibagikan di panel `sumobase.my.id`.
2. **Konfirmasi ke penyedia DBaaS (Sumobase):**
   - Apakah tersedia **database kedua** (terpisah) untuk lingkungan **Preview/Staging**?
   - Apakah koneksi wajib memakai **SSL** (`?sslmode=require`) dan apakah tersedia **port direct `5432`** khusus untuk menjalankan *schema migration* (karena `6432` adalah PgBouncer pooler)?
3. **Konfirmasi pilihan Auth & Storage pendamping Postgres:**
   - **Auth:** **Better Auth** (self-hosted langsung di Postgres Anda — disarankan) atau **Clerk** (Vercel Marketplace)?
   - **File Storage:** **Vercel Blob Private Store** (disarankan untuk integrasi native Vercel) atau S3/R2 eksternal?
