# SOP Operasional, Pemeliharaan, & Disaster Recovery — SIM Aset UNUGHA Cilacap

**Dokumen Acuan:** `SIMASET-UNUGHA-PLAN-001` (Bab 11–12 & `VSP-19..26`)  
**Aplikasi Production:** `https://project-aset.vercel.app`  
**Repository:** `https://github.com/abyfineid/project-aset`

---

## 1. SOP Operasional Harian & Mingguan

| Frekuensi | Aktivitas | PIC | Cara Verifikasi |
|---|---|---|---|
| **Harian** | Cek kesehatan aplikasi & koneksi PostgreSQL | Unit TI / DevOps | Akses `/api/health` (harus `200 OK`, `database: "connected"`). |
| **Harian** | Pantau runtime error Vercel Functions | Unit TI / DevOps | Jalankan `vercel logs --deployment <prod-url> -q level:error` atau cek Vercel Dashboard → Logs. |
| **Harian** | Proses antrean persetujuan Mutasi / Pinjam / Penghapusan | Pengelola Aset & Pimpinan | Buka `/transactions`, tinjau status `PENDING`, cetak Berita Acara bila disetujui. |
| **Mingguan** | Tinjau KPI kelengkapan lokasi, custodian & aset rusak | Pengelola Aset & Sarpras | Buka `/reports` → cek kartu KPI & daftar pengecualian. |
| **Berkala** | Review akses akun & peran aktif | Admin Sistem & Auditor | Buka `/admin/users` → nonaktifkan akun pegawai/petugas yang sudah tidak bertugas. |

---

## 2. SOP Keamanan & Manajemen Secret

1. **Pemisahan Secret:** `DATABASE_URL` dan `BETTER_AUTH_SECRET` disimpan **hanya** sebagai Vercel Environment Variables bertipe `Secret` (tidak pernah di-commit ke Git).
2. **Rotasi Password Database / Secret:**
   - Ganti password pada panel DBaaS (`sumobase.my.id`).
   - Perbarui di Vercel:
     ```powershell
     vercel env update DATABASE_URL --environment production
     vercel deploy --prod --yes
     ```
   - Perbarui `.env.local` pengembang lokal.
3. **2FA & Kepemilikan:** Pastikan minimal 2 administrator institusional UNUGHA memiliki akses ke GitHub (`abyfineid/project-aset`), Vercel Team, dan panel database PostgreSQL, dengan 2FA aktif.

---

## 3. Prosedur Backup & Pemulihan (Database & Vercel Blob Terpisah)

> **Penting:** Backup PostgreSQL **tidak** mencakup file dokumen/foto yang tersimpan di **Vercel Blob Private Store (`project-aset-private`)**. Keduanya harus dibackup dan diuji terpisah.

### A. Backup & Restore PostgreSQL
- **Backup Logis Harian/Pre-Cutover:**
  ```powershell
  pg_dump "$env:DATABASE_URL" --format=custom --no-owner --no-acl -f "backup-simaset-$(Get-Date -Format yyyyMMdd-HHmm).dump"
  ```
- **Restore ke Database Uji Non-Production:**
  ```powershell
  pg_restore --dbname="$env:TEST_DATABASE_URL" --clean --if-exists --no-owner --no-acl backup-simaset.dump
  ```
- **Verifikasi:** Cocokkan jumlah baris pada tabel `assets`, `asset_transactions`, `attachments`, dan `audit_logs`.

### B. Backup & Rekonsiliasi Vercel Blob Private Store
- **Daftar Objek Store:**
  ```powershell
  vercel blob list --store store_jJMqcAgn0JwNhPzC
  ```
- **Arsip Berkala:** Unduh/sinkronkan objek privat ke penyimpanan arsip terpisah dan cocokkan checksum SHA-256 terhadap kolom `sha256_checksum` di tabel `attachments`.

---

## 4. Prosedur Rollback Aplikasi & Schema

1. **Rollback Aplikasi di Vercel (Instan, tanpa rebuild):**
   ```powershell
   vercel rollback status
   vercel rollback <deployment-url-sebelumnya>
   ```
   *(Catatan: `vercel rollback` menonaktifkan auto-assign domain untuk push baru; jalankan `vercel promote` setelah perbaikan selesai.)*
2. **Strategi Perubahan Schema Database:**
   - Selalu gunakan **forward-fix migration** (`npx drizzle-kit generate` → review SQL → `npm run db:migrate`) daripada menurunkan versi skema yang dapat merusak data transaksi baru.
   - Jangan pernah memulihkan dump lama ke Production tanpa menganalisis transaksi yang terjadi setelah waktu backup.
