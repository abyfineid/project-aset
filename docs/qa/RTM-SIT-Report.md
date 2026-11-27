# Requirement Traceability Matrix (RTM) & Laporan SIT — SIM Aset UNUGHA Cilacap

**Dokumen Acuan:** `SIMASET-UNUGHA-PLAN-001` (Fase 7, Gate `G7`)  
**Lingkungan Uji:** `https://project-aset.vercel.app` (Vercel `sin1`) + PostgreSQL 16.14 (`jkt-001:6432`) + Vercel Blob Private Store (`sin1`)  
**Tanggal Eksekusi SIT:** 27 November 2026

---

## 1. Ringkasan Hasil Pengujian Otomatis & SIT

| Jenis Pengujian | Perintah / Target | Hasil Aktual | Status |
|---|---|---|---|
| **Lint & Typecheck** | `npm run lint`, `npm run typecheck` | 0 errors, 0 warnings | **PASS** |
| **Unit & Validation Tests** | `npm run test` (Vitest, 6 files) | 22 / 22 test lulus (RBAC 8 peran, storage path/MIME, asset code, schemas, operations, CSV migration) | **PASS** |
| **DB Concurrency & Indexes** | `npm run test:sit` | 5 alokasi kode paralel menghasilkan 5 kode unik berurutan; 4 indeks integritas terverifikasi; DB query `p95 = 20ms` | **PASS** |
| **Live Security Negative Checks** | `vercel curl` ke 3 API & 9 halaman tanpa sesi | Seluruh API privat mengembalikan `401 Unauthorized`; seluruh halaman privat mengembalikan `307 Redirect` ke `/login` | **PASS** |
| **Private Blob Store Check** | `vercel blob get-store store_jJMqcAgn0JwNhPzC` | Store aktif, `Access: Private`, `Region: sin1` | **PASS** |
| **Production Health & Auth** | `/api/health` & `/api/auth/ok` | `200 OK` (`database: "connected"`, `156–194ms`), `{"ok":true}` | **PASS** |
| **Runtime Error Scan** | `vercel logs -q level:error` | `recordsReturned: 0` (tidak ada error runtime) | **PASS** |

---

## 2. Requirement Traceability Matrix (`FR-01` s.d. `FR-26`)

| ID | Kebutuhan | Prioritas | Implementasi Utama | Verifikasi / Status |
|---|---|---|---|---|
| **FR-01** | Autentikasi | `M` | `src/lib/auth.ts`, `/login`, `/setup`, `/api/auth/[...all]` | **MVP Terimplementasi & Lulus** (`/api/auth/ok` = `200`) |
| **FR-02** | RBAC & Lingkup Akses | `M` | `src/lib/rbac.ts`, `src/lib/auth-session.ts`, `src/proxy.ts` | **MVP Terimplementasi & Lulus** (`tests/rbac.test.ts` + live `401`/`307`) |
| **FR-03** | Master Organisasi | `M` | `org_units`, `src/modules/master/service.ts`, `/master` | **MVP Terimplementasi & Lulus** |
| **FR-04** | Master Lokasi | `M` | `locations`, `src/modules/master/service.ts`, `/master` | **MVP Terimplementasi & Lulus** |
| **FR-05** | Master Kategori/Jenis | `M` | `asset_categories`, `asset_types`, `/master` | **MVP Terimplementasi & Lulus** |
| **FR-06** | Registrasi Aset | `M` | `src/modules/assets/service.ts`, `/assets/new` | **MVP Terimplementasi & Lulus** (`tests/schemas.test.ts`) |
| **FR-07** | Kode Unik & QR | `M` | `src/lib/asset-code.ts`, `qrcode` SVG di `/assets/[id]` | **MVP Terimplementasi & Lulus** (`npm run test:sit` 5x paralel) |
| **FR-08** | Dokumen Aset Privat | `M` | `src/lib/storage.ts`, `/api/upload`, `/api/attachments/[id]` | **MVP Terimplementasi & Lulus** (`tests/storage.test.ts` + `401`) |
| **FR-09** | Penerimaan Aset | `M` | `registerAsset` (`PENERIMAAN` tx + `asset_assignments`) | **MVP Terimplementasi & Lulus** |
| **FR-10** | Mutasi Aset | `M` | `proposeTransfer`, `decideTransaction`, `/transactions/[id]/berita-acara` | **MVP Terimplementasi & Lulus** (`tests/operations.test.ts`) |
| **FR-11** | Peminjaman/Pengembalian | `S` | `proposeLoan`, `returnLoan` di `/transactions` | **Masuk MVP & Terimplementasi** |
| **FR-12** | Pemeliharaan / Work Order | `M` | `src/modules/maintenance/service.ts`, `/maintenance` | **MVP Terimplementasi & Lulus** |
| **FR-13** | Pengingat Servis/Garansi | `S` | — | **Deferred ke Rilis 1.1** (menunggu `DEC-09` SMTP/notifikasi) |
| **FR-14** | Stock Opname | `M` | `src/modules/stocktakes/service.ts`, `/stocktakes`, `/stocktakes/[id]` | **MVP Terimplementasi & Lulus** |
| **FR-15** | Penyesuaian | `M` | Penutupan opname + pencatatan transaksi & `audit_logs` | **MVP Terimplementasi** (alur lanjutan dapat diperluas di `/assets/[id]`) |
| **FR-16** | Penyusutan | `S` | Tabel `asset_financials` siap di skema | **Deferred** (menunggu keputusan tertulis Finance `DEC-06`) |
| **FR-17** | Penghapusan | `M` | `proposeDisposal`, `decideTransaction` (nonaktif permanen, histori utuh) | **MVP Terimplementasi & Lulus** |
| **FR-18** | Pencarian | `M` | `listAssets` + index PostgreSQL di `/assets` | **MVP Terimplementasi & Lulus** |
| **FR-19** | Dashboard | `M` | `getDashboardSummary` di `/dashboard` | **MVP Terimplementasi & Lulus** |
| **FR-20** | Laporan | `M` | `getOperationalKpisAndReports` di `/reports` | **MVP Terimplementasi & Lulus** |
| **FR-21** | Ekspor | `M` | `exportAssetRegisterCsv` di `/api/reports/export` | **MVP Terimplementasi & Lulus** |
| **FR-22** | Notifikasi | `S` | — | **Deferred ke Rilis 1.1** (menunggu `DEC-09` SMTP/Vercel Schedules) |
| **FR-23** | Audit Trail | `M` | `audit_logs` + `writeAuditLog`, tampil di `/reports` | **MVP Terimplementasi & Lulus** |
| **FR-24** | Impor Data | `M` | `src/modules/migration/`, `/import`, `/api/import/template` | **MVP Terimplementasi & Lulus** (`tests/migration.test.ts`) |
| **FR-25** | API Integrasi | `L` | — | **Out of Scope MVP** (menunggu kontrak sistem eksternal `DEC-09`) |
| **FR-26** | Akses Mobile | `S` | Layout responsif Tailwind untuk form, daftar & scan input | **Masuk MVP (Responsif)** |

---

## 3. Catatan Kesiapan Gerbang G7 & G8

- **Defect S1 / S2 Terbuka:** `0`
- **Tindak Lanjut Sebelum Go-Live Penuh ke Pengguna Kampus:**
  1. Jalankan skenario manual **UAT-01 s.d. UAT-10** pada [UAT-Test-Scripts.md](./UAT-Test-Scripts.md) bersama Key User UNUGHA.
  2. Hubungkan auto-deploy GitHub (`abyfineid/project-aset`) di Vercel Dashboard → Settings → Git.
  3. Jadwalkan uji backup & restore DB + Vercel Blob ke database non-production sebelum cutover resmi (`SOP-Operasional-dan-Runbook.md`).
