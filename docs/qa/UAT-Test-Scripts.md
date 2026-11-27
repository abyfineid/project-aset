# Skenario User Acceptance Testing (UAT) — SIM Aset UNUGHA Cilacap

**Dokumen Acuan:** `SIMASET-UNUGHA-PLAN-001` (Fase 8, Gate `G8`)  
**URL Lingkungan Uji:** `https://project-aset.vercel.app`  
**Tanggal:** 27 November 2026

---

## Petunjuk Pelaksanaan
- Setiap skenario diuji oleh **Key User / Pemilik Proses** sesuai perannya.
- Tandai `PASS` / `FAIL` dan catat nomor defect bila ada (`S1`–`S4`).
- Tidak boleh ada defect `S1` (Critical) atau `S2` (High) terbuka saat penandatanganan Berita Acara UAT.

---

## Matriks Skenario UAT per Peran (8 Peran)

| ID UAT | Peran Penguji | Skenario Pengujian | Langkah Singkat | Hasil yang Diharapkan | Status | Catatan / Penguji |
|---|---|---|---|---|---|---|
| **UAT-01** | `ADMIN_SISTEM` | Bootstrap & Manajemen Master | Buka `/master`, tambah 1 Unit, 1 Lokasi, 1 Kategori; buka `/admin/users`, buat akun untuk peran lain. | Data master tersimpan; akun & peran baru tercatat di `audit_logs`. | `[ ] PASS / [ ] FAIL` | |
| **UAT-02** | `PENGELOLA_ASET` | Registrasi Aset & QR Label | Buka `/assets/new`, isi data aset + nomor seri, simpan. | Kode unik `UGH-[KAT]-[THN]-[URUT]` terbuat; QR SVG tampil dan dapat dicetak. | `[ ] PASS / [ ] FAIL` | |
| **UAT-03** | `PENGELOLA_ASET` | Unggah & Unduh Dokumen Privat | Di `/assets/[id]`, unggah file PDF/JPG (`BAST`/`PHOTO`), lalu klik **Unduh / Lihat**. | Upload langsung ke Vercel Blob Private Store berhasil; file hanya bisa diakses saat login. | `[ ] PASS / [ ] FAIL` | |
| **UAT-04** | `PETUGAS_UNIT` | Isolasi Lingkup Unit (Negative Test) | Login sebagai `PETUGAS_UNIT` Unit A, buka `/assets` dan coba akses URL aset milik Unit B. | Register hanya menampilkan aset Unit A; akses ke aset Unit B ditolak (`Forbidden`). | `[ ] PASS / [ ] FAIL` | |
| **UAT-05** | `PETUGAS_UNIT` → `PIMPINAN` | Mutasi Aset & Pemisahan Tugas | Unit A mengajukan mutasi di `/transactions`; cek akun pengusul tidak melihat tombol Setujui; login `PIMPINAN` dan klik Setujui, lalu cetak **Berita Acara**. | Pengusul tidak bisa menyetujui sendiri; setelah disetujui `PIMPINAN`, lokasi aktif berubah, histori lama utuh, Berita Acara siap cetak. | `[ ] PASS / [ ] FAIL` | |
| **UAT-06** | `PENGGUNA_PEMINJAM` | Peminjaman & Pengembalian | Ajukan pinjam aset berstatus `TERSEDIA` di `/transactions`; setelah disetujui `PIMPINAN`, proses pengembalian. | Status aset berubah `TERSEDIA` → `DIPINJAM` → `TERSEDIA` (atau `RUSAK` bila kondisi rusak). | `[ ] PASS / [ ] FAIL` | |
| **UAT-07** | `TEKNISI` | Pemeliharaan / Work Order | Laporkan kerusakan di `/maintenance`; teknisi klik **Mulai Kerjakan**, lalu **Selesaikan Work Order** dengan biaya & hasil uji. | Status aset berubah menjadi `DALAM_PEMELIHARAAN` lalu kembali `DIGUNAKAN`/`RUSAK`; biaya tercatat. | `[ ] PASS / [ ] FAIL` | |
| **UAT-08** | `PENGELOLA_ASET` | Stock Opname Fisik | Buat sesi di `/stocktakes`, scan/input kode aset cocok, beda lokasi, dan kode tak terdaftar, lalu tutup sesi. | Hasil diklasifikasikan (`MATCH`, `LOCATION_MISMATCH`, `UNREGISTERED`); aset belum scan ditandai `MISSING`. | `[ ] PASS / [ ] FAIL` | |
| **UAT-09** | `PENGELOLA_ASET` | Impor Data Lama CSV | Buka `/import`, unduh template, jalankan **Simulasi (Dry-Run)**, lalu **Commit**, dan ulangi file sama. | Dry-run memisahkan valid/duplikat/gagal; re-run tidak menggandakan record; Exception CSV dapat diunduh. | `[ ] PASS / [ ] FAIL` | |
| **UAT-10** | `AUDITOR` / `KEUANGAN` | Laporan, Ekspor CSV & Audit | Buka `/reports`, periksa KPI & `audit_logs`, klik **Ekspor Register CSV**; pastikan `AUDITOR` tidak melihat tombol mutasi/hapus. | Ekspor CSV terbuka rapi di Excel; aktivitas ekspor tercatat di `audit_logs`; Auditor read-only. | `[ ] PASS / [ ] FAIL` | |

---

## Lembar Persetujuan UAT (Gerbang G8)

| Peran | Nama | Tanda Tangan | Tanggal |
|---|---|---|---|
| Product Owner / Pemilik Proses | | | |
| Kepala Unit Pengelola Aset / Sarpras | | | |
| Perwakilan Unit Pilot (Key User) | | | |
| QA Lead / Unit TI | | | |
