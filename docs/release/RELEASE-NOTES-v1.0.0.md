# Release Notes — SIM Aset UNUGHA Cilacap `v1.0.0`

**Tanggal Rilis:** 27 November 2026  
**Target Production:** `https://project-aset.vercel.app`  
**Repository:** `https://github.com/abyfineid/project-aset`

---

## Ringkasan Rilis MVP (`v1.0.0`)

Rilis perdana **SIM Aset UNUGHA Cilacap** menyediakan platform manajemen siklus hidup aset kampus berbasis web responsif (**Next.js 16 App Router + TypeScript** di **Vercel** region `sin1`, **PostgreSQL 16** Jakarta `jkt-001:6432`, **Better Auth**, dan **Vercel Blob Private Store**).

### Fitur Terimplementasi (MVP)
- **Keamanan, Autentikasi & RBAC 8 Peran (`FR-01`, `FR-02`):** Bootstrap admin satu kali (`/setup`), login sesi cookie SSR (`/login`), proteksi proxy + validasi server-side untuk 8 peran (`ADMIN_SISTEM`, `PENGELOLA_ASET`, `PETUGAS_UNIT`, `KEUANGAN`, `PIMPINAN`, `AUDITOR`, `TEKNISI`, `PENGGUNA_PEMINJAM`), serta pemisahan pemohon–penyetuju.
- **Data Master (`FR-03`–`FR-05`):** Pengelolaan Unit Organisasi, Lokasi hierarkis, Kategori Aset, Vendor, Sumber Dana, dan Manajemen Pengguna (`/master`, `/admin/users`), dilengkapi seed awal UNUGHA (`npm run db:seed`).
- **Register Aset, Kode Unik & QR Label (`FR-06`–`FR-09`, `FR-18`):** Registrasi aset (`/assets/new`), pembangkitan kode unik atomik (`UGH-[KATEGORI]-[TAHUN]-[URUT]`), cek duplikasi serial per kategori, label QR SVG siap cetak (`/assets/[id]`), serta unggah/unduh dokumen privat via Vercel Blob Private Store.
- **Transaksi Operasional (`FR-10`–`FR-12`, `FR-14`, `FR-15`, `FR-17`):** Mutasi antar unit/lokasi dengan Berita Acara siap cetak (`/transactions/[id]/berita-acara`), peminjaman & pengembalian, usulan & persetujuan penghapusan, work order pemeliharaan (`/maintenance`), serta sesi Stock Opname fisik (`/stocktakes`).
- **Dashboard, Laporan, Ekspor & Audit (`FR-19`–`FR-21`, `FR-23`):** Dashboard KPI (`/dashboard`), laporan pengecualian, ekspor CSV UTF-8 BOM (`/api/reports/export`), dan audit trail *append-only* (`/reports`).
- **Migrasi Data Lama (`FR-24`):** Template CSV resmi (`/api/import/template`), simulasi *dry-run*, impor idempoten dengan `legacy_code`, serta ekspor Exception CSV (`/import`).

### Item Backlog Rilis Berikutnya (Deferred / Out-of-Scope MVP)
- `FR-13` (Pengingat jadwal servis/garansi) & `FR-22` (Notifikasi email/terjadwal) — menunggu penetapan layanan SMTP/notifikasi (`DEC-09`).
- `FR-16` (Penyusutan & nilai buku otomatis) — tabel `asset_financials` sudah tersedia; aktivasi menunggu keputusan tertulis Finance (`DEC-06`).
- `FR-25` (API integrasi eksternal) — menunggu kontrak data pemilik sistem terkait (`DEC-09`).
