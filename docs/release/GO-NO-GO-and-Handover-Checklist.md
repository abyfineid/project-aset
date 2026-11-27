# Checklist GO / NO-GO, Hypercare, & Serah Terima Operasional (Tahap 9–10)

**Dokumen Acuan:** `SIMASET-UNUGHA-PLAN-001` (Fase 9–10, Gate `G9` & `G10`)  
**Release Tag:** `v1.0.0`  
**URL Production:** `https://project-aset.vercel.app`

---

## 1. Checklist Keputusan GO / NO-GO (Gerbang `G9`)

| Kriteria Wajib | Status Verifikasi | Bukti / Referensi |
|---|---|---|
| Seluruh 22 tabel PostgreSQL terpasang tanpa drift | **PASS** | `npm run verify:prod` |
| Tidak ada defect Severity 1 (`S1`) / Severity 2 (`S2`) terbuka | **PASS** | [RTM-SIT-Report.md](../qa/RTM-SIT-Report.md) |
| Lint, Typecheck, & 22 Unit Tests lulus | **PASS** | `npm run lint`, `npm run typecheck`, `npm run test` |
| Concurrency generator kode & integritas DB lulus | **PASS** | `npm run test:sit` (5/5 unik paralel) |
| Uji negatif API & proteksi route tanpa sesi lulus | **PASS** | `401 Unauthorized` & `307 Redirect` ke `/login` |
| Private Blob Store aktif & terhubung | **PASS** | `project-aset-private` (`store_jJMqcAgn0JwNhPzC`, `sin1`) |
| Pre-cutover backup snapshot tersedia | **PASS** | `npm run backup:snapshot` (tersimpan lokal di `backups/`) |
| Smoke test Production (`/api/health`, `/api/auth/ok`, logs) | **PASS** | `vercel curl` (`200 OK`, 0 error logs) |
| UAT oleh Key User & Pilot Unit ditandatangani | **MENUNGGU** | Gunakan [UAT-Test-Scripts.md](../qa/UAT-Test-Scripts.md) |
| Pemisahan database Non-Prod/Preview vs Production | **PERLU TINDAK LANJUT** | Siapkan database kedua bila Preview dipakai UAT terpisah |

---

## 2. Rencana Hypercare 2 Minggu (`HYP-01` s.d. `HYP-09`)

1. **Monitoring Harian (`HYP-01`):**
   - Cek `https://project-aset.vercel.app/api/health` dan `vercel logs -q level:error` setiap hari kerja.
   - Pantau pemakaian kuota Vercel Functions/Blob dan koneksi PostgreSQL port `6432`.
2. **Triage Dukungan & Audit Sampel (`HYP-02`–`HYP-05`):**
   - Catat seluruh laporan pengguna menurut severity (`S1` 1 jam, `S2` 4 jam, `S3` 1 hari kerja, `S4` 3 hari kerja).
   - Verifikasi sampel transaksi registrasi, mutasi, pemeliharaan, dan opname pada `/reports`.
3. **Verifikasi Backup & Rotasi Secret (`HYP-06`–`HYP-07`):**
   - Lakukan uji restore backup PostgreSQL & verifikasi checksum objek Blob ke database uji sebelum menutup hypercare.
   - Rotasi password PostgreSQL dan perbarui `DATABASE_URL` di Vercel Production.
   - Pastikan akun Vercel, GitHub (`abyfineid/project-aset`), dan DBaaS dikuasai minimal 2 admin institusional UNUGHA dengan 2FA aktif.

---

## 3. Berita Acara Serah Terima Operasional (Gerbang `G10`)

Dengan menandatangani dokumen ini, implementasi sistem **SIM Aset UNUGHA Cilacap (`v1.0.0`)** dinyatakan telah diserahterimakan kepada tim pengelola operasional UNUGHA Cilacap.

| Peran | Nama / Jabatan | Tanda Tangan | Tanggal |
|---|---|---|---|
| Sponsor / Pimpinan UNUGHA | | | |
| Product Owner / Kepala Sarpras | | | |
| Kepala Unit TI / Operasional | | | |
| Project Manager / Tim Implementasi | | | |
