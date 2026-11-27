# TASK PLAN PENGEMBANGAN
# SISTEM INFORMASI MANAJEMEN ASET (SIM ASET) UNUGHA CILACAP

**Kode dokumen:** SIMASET-UNUGHA-PLAN-001  
**Versi:** 1.1  
**Tanggal penyusunan:** 27 November 2026  
**Status:** Rencana kerja teknis v1.1 — untuk validasi dan persetujuan proyek  
**Dokumen acuan:** *Desain Sistem Informasi Manajemen Aset UNUGHA Cilacap*, versi 1.1 (penyesuaian Vercel + Supabase), 27 November 2026  
**Target:** Pengembangan Next.js pada Vercel + Supabase, pengujian, migrasi data, peluncuran production, dan stabilisasi awal.

---

## 1. Tujuan dokumen

Task plan ini menerjemahkan dokumen desain SIM Aset UNUGHA menjadi pekerjaan yang dapat ditugaskan, dipantau, diuji, dan disetujui. Rencana mencakup seluruh siklus proyek mulai dari inisiasi, validasi proses bisnis, desain rinci, penyiapan infrastruktur, pengembangan aplikasi, migrasi data, pengujian, UAT, pilot, go-live, sampai serah terima operasional.

Rencana ini juga menetapkan cara memverifikasi setiap progres. Sebuah task tidak dianggap selesai hanya karena kode telah dibuat atau dokumen telah ditulis. Task dinyatakan selesai setelah hasilnya memiliki bukti, telah diperiksa oleh pihak yang tepat, memenuhi kriteria penerimaan, dan statusnya diperbarui pada project tracker.

## 2. Dasar, ruang lingkup, dan asumsi

### 2.1 Dasar rancangan

Task plan diselaraskan dengan rancangan SIM Aset yang mencakup:

- Data master organisasi, lokasi, kategori, jenis aset, vendor, sumber dana, pengguna, dan peran.
- Registrasi, kode aset unik, QR/barcode, dokumen pendukung, penerimaan, penempatan, dan histori aset.
- Mutasi, peminjaman/pengembalian, pemeliharaan, stock opname, penyesuaian, serta penghapusan.
- Dashboard, pencarian, laporan, ekspor, impor data, notifikasi, dan audit trail.
- Pengelolaan atribut keuangan dan penyusutan sesuai kebijakan yang disahkan oleh fungsi keuangan.
- Aplikasi web responsif dengan frontend, backend/API, basis data relasional, penyimpanan dokumen, kontrol akses berbasis peran, monitoring, backup, dan pemulihan.

### 2.2 Prioritas fitur sesuai desain

| Kategori | Kebutuhan | Perlakuan dalam task plan |
|---|---|---|
| **M — wajib** | FR-01 s.d. FR-10, FR-12, FR-14, FR-15, FR-17 s.d. FR-21, FR-23, FR-24 | Masuk target rilis awal/MVP. Harus selesai dan lolos verifikasi sebelum go-live, kecuali ada perubahan ruang lingkup yang disetujui tertulis. |
| **S — sebaiknya tersedia** | FR-11, FR-13, FR-16, FR-22, FR-26 | Diputuskan pada discovery berdasarkan kebutuhan, waktu, anggaran, dan kesiapan kebijakan. Bila tidak masuk MVP, dicatat sebagai backlog rilis berikutnya. |
| **L — lanjutan** | FR-25 | API integrasi dibangun setelah sistem tujuan, pemilik data, autentikasi, dan kontrak integrasi disetujui. Tidak menjadi penghalang MVP bila integrasi belum dibutuhkan. |

**Catatan penting:** rancangan memasukkan alur perencanaan/permintaan kebutuhan aset, tetapi belum menetapkan kebutuhan fungsional tersendiri untuk modul permintaan/pengadaan lengkap. Pada fase discovery, pemilik proses harus memutuskan apakah alur ini dikelola dalam SIM Aset, tetap berada di sistem/proses lain, atau menjadi perubahan ruang lingkup terpisah.

### 2.3 Asumsi dan batasan

1. Dokumen desain versi 1.1 menetapkan baseline teknis **Next.js App Router + TypeScript pada Vercel** serta **Supabase Managed Platform** (PostgreSQL, Auth, Storage, CLI; Edge Functions/Cron bila diperlukan). Struktur organisasi, kebijakan aset, alur persetujuan, kode aset, kebijakan keuangan, integrasi, retensi, SLA, region, dan plan layanan tetap harus divalidasi oleh UNUGHA.
2. Jadwal indikatif adalah **12 minggu dari kickoff sampai go-live**, dilanjutkan **2 minggu hypercare**. Sebagian pekerjaan dilakukan paralel. Jadwal bukan komitmen tanggal tetap dan harus dibaseline setelah tim, data, keputusan, serta infrastruktur tersedia.
3. Stack inti telah diarahkan ke Vercel + Supabase. Framework aplikasi yang direkomendasikan adalah Next.js App Router + TypeScript; database adalah Supabase Managed PostgreSQL; autentikasi menggunakan Supabase Auth; file menggunakan Supabase Storage. Library UI, ORM/query builder, layanan email, monitoring tambahan, dan integrasi tetap dipilih setelah evaluasi. Perubahan stack inti memerlukan ADR dan persetujuan TI/PO.
4. Sumber data aset lama, jumlah aset, jumlah pengguna serentak, jumlah lokasi, dan kualitas data belum diketahui. Estimasi migrasi serta uji beban harus diperbarui setelah profiling.
5. Penyusutan dan nilai buku hanya diaktifkan setelah kebijakan kapitalisasi, masa manfaat, metode, nilai residu, periode, cut-off, serta rekonsiliasi disetujui unit keuangan.
6. Integrasi SSO, sistem keuangan, pengadaan, dan layanan email bergantung pada persetujuan pemilik sistem terkait.
7. Setiap target nonfungsional (misalnya 95% halaman umum selesai dalam <= 3 detik, ketersediaan 99,5%, RPO 24 jam, dan RTO 8 jam) adalah **target usulan**. Pemilik layanan dan TI harus mengesahkannya. Backup Supabase Database tidak mencakup objek Supabase Storage; backup file wajib dirancang dan diuji secara terpisah.
8. Vercel Local/Preview/Production dan Supabase Local/non-production/production harus dipetakan secara tegas. Rekomendasi minimum ialah project Supabase non-production terpisah dari project production; tidak ada Vercel Preview yang mengarah ke database production.
9. Supabase RLS dan grants wajib diterapkan pada setiap tabel di schema yang terekspos. UI hiding atau pemeriksaan role pada frontend tidak cukup sebagai kontrol akses.
10. Supabase Storage untuk dokumen aset harus menggunakan private bucket. Backup database Supabase tidak mencakup objek Storage; salinan/backup object storage dan uji restore harus menjadi deliverable tersendiri.
11. Supabase CLI migrations adalah satu-satunya jalur normal untuk perubahan schema. Perubahan dashboard manual wajib direkonsiliasi menjadi migration di Git. Migration production memerlukan approval, backup, dan change window.
12. Paket @supabase/ssr digunakan untuk session cookie SSR Next.js sesuai panduan resmi saat penyusunan; pin versi dan jalankan regression test saat upgrade karena status/API package dapat berubah.
13. Penggunaan Vercel Functions dan Supabase Edge Functions/Cron tunduk pada kuota, durasi, payload, region, dan harga plan aktif. Lakukan batch processing untuk pekerjaan berat dan verifikasi batas layanan saat pengadaan.
14. Project Vercel dan Supabase sebaiknya dimiliki organisasi UNUGHA, bukan akun pribadi developer; minimal dua administrator institusional dan prosedur pemulihan akses harus ditetapkan.

## 3. Hasil akhir proyek (definition of success)

Proyek dapat dinyatakan berhasil memasuki production apabila seluruh kondisi berikut terpenuhi:

1. Pemilik proses, pemilik produk, admin aplikasi, pengelola aset, fungsi keuangan, unit TI, dan key user telah ditunjuk.
2. SRS, alur kerja, matriks hak akses, kamus data, aturan kode aset, status/transisi aset, dan kriteria penerimaan telah disahkan.
3. Semua fitur MVP yang disepakati terimplementasi, terdokumentasi, dan lulus pengujian.
4. Pengguna hanya dapat melihat dan melakukan tindakan sesuai role serta lingkup unit/lokasi.
5. Registrasi mencegah duplikasi kode aset, termasuk dalam kondisi dua pengguna membuat transaksi bersamaan.
6. Riwayat transaksi, perubahan lokasi/penanggung jawab, dokumen pendukung, dan audit trail dapat ditelusuri.
7. Migrasi data telah direkonsiliasi; baris gagal, duplikat, atau belum terverifikasi memiliki daftar tindak lanjut dan tidak disamarkan sebagai data valid.
8. SIT, pengujian keamanan, pengujian performa, recovery test, dan UAT memenuhi kriteria keluar yang disetujui.
9. Tidak ada defect Severity 1 atau Severity 2 yang terbuka pada saat go-live. Defect Severity 3 hanya boleh ditunda dengan persetujuan tertulis pemilik produk, pemilik proses, dan PIC teknis, disertai workaround dan target perbaikan.
10. Backup, monitoring, SSL/TLS, akses administrasi, runbook, prosedur rollback, dan jalur eskalasi insiden telah diuji.
11. Admin dan key user telah dilatih; SOP dan panduan pengguna tersedia.
12. Berita acara go-live dan serah terima operasional telah disetujui pihak berwenang.

## 4. Tata kelola proyek dan penanggung jawab

Nama jabatan berikut adalah **peran proyek yang diusulkan**, bukan pernyataan mengenai struktur resmi UNUGHA. Satu orang dapat merangkap peran jika disetujui, tetapi fungsi pengusul, pemeriksa, dan penyetuju transaksi aset perlu tetap dipisahkan.

| Peran | Tanggung jawab | Akuntabilitas utama |
|---|---|---|
| Sponsor / Steering Committee | Menetapkan arah, prioritas, anggaran, dan keputusan lintas unit; menyelesaikan eskalasi. | Persetujuan charter, ruang lingkup, perubahan besar, dan go/no-go. |
| Product Owner (PO) / Pemilik Proses | Menetapkan kebutuhan, prioritas backlog, aturan bisnis, dan menerima hasil. | SRS, acceptance criteria, UAT, dan penerimaan produk. |
| Project Manager (PM) | Mengelola jadwal, kapasitas, risiko, dependensi, rapat, status, dan perubahan. | Baseline proyek, laporan progres, issue/risk log. |
| Business Analyst (BA) | Wawancara, pemetaan AS-IS/TO-BE, kebutuhan, aturan, dan traceability. | SRS, BPMN/flow, backlog, serta traceability matrix. |
| UI/UX Designer | Prototipe, alur layar, usability, responsivitas, dan aksesibilitas. | Desain antarmuka yang telah disetujui pengguna. |
| Backend Developer | API, logika bisnis, workflow, validasi, integrasi, dan keamanan aplikasi. | Backend teruji dan dokumentasi API. |
| Frontend Developer | Halaman web, formulir, dashboard, pencarian, laporan, dan QR scanning. | Antarmuka teruji dan responsif. |
| Database Engineer / DBA | ERD, skema, constraint, indeks, migrasi schema, backup, dan optimasi. | Konsistensi, integritas, dan performa basis data. |
| DevOps / Infrastruktur / Security | Lingkungan, pipeline, deployment, secrets, hardening, monitoring, backup, dan recovery. | Infrastruktur siap production dan runbook. |
| QA / Test Lead | Test plan, test case, SIT, regression, defect, verifikasi perbaikan, dan laporan. | Bukti pengujian dan rekomendasi release readiness. |
| Data Migration Lead | Profiling, mapping, cleansing, staging, trial import, rekonsiliasi, dan cutover data. | Berita acara migrasi dan daftar pengecualian. |
| Pengelola Aset / Sarpras | Menetapkan master aset, proses, label, penerimaan, mutasi, opname, dan penghapusan. | Validitas data dan proses aset. |
| Keuangan | Menetapkan perlakuan nilai, kapitalisasi, penyusutan, dan rekonsiliasi. | Persetujuan data dan aturan finansial. |
| Key User / PIC Unit | Mengonfirmasi aset fisik, lokasi, penanggung jawab, uji proses, dan pelatihan. | Validasi per unit/lokasi. |
| Auditor / Penjaminan Mutu | Menelaah kontrol, jejak bukti, dan keterlacakan. | Telaah kontrol dan akses baca sesuai mandat. |

## 5. Rencana jadwal tingkat tinggi

| Fase | Periode indikatif | Fokus | Gerbang verifikasi |
|---|---|---|---|
| 0. Inisiasi dan tata kelola | Minggu 1 | Kickoff, charter, peran, tracker, risiko, komunikasi. | G0 — proyek resmi dimulai dan pemilik keputusan tersedia. |
| 1. Discovery dan validasi | Minggu 1–2 | Proses, kebijakan, data awal, scope MVP, role, target layanan. | G1 — kebutuhan dan keputusan kritis disetujui. |
| 2. Desain rinci | Minggu 3 | SRS, prototipe, ERD, workflow, arsitektur, test/migration plan. | G2 — desain siap dibangun. |
| 3. Fondasi platform | Minggu 3–4 | Next.js/Vercel project, Supabase projects, CLI migrations, Auth + SSR, RLS, Storage private bucket, CI/CD, secrets, monitoring, backup. | G3 — Preview deployment dan Supabase non-production tervalidasi; security baseline lulus. |
| 4. Pengembangan modul inti | Minggu 4–6 | Master, register, penerimaan, QR, dokumen, penempatan, mutasi. | G4 — alur aset inti lulus demonstrasi dan tes. |
| 5. Pengembangan transaksi dan laporan | Minggu 7–8 | Pemeliharaan, opname, penyesuaian, penghapusan, laporan, ekspor. | G5 — seluruh alur MVP selesai di lingkungan testing. |
| 6. Migrasi data dan integrasi | Minggu 8–9 | Profiling, cleansing, trial import, rekonsiliasi, integrasi yang disetujui. | G6 — hasil migrasi uji dapat dipertanggungjawabkan. |
| 7. SIT, keamanan, performa, recovery | Minggu 9–10 | Pengujian end-to-end dan nonfungsional. | G7 — tidak ada defect kritis/tinggi yang menghalangi UAT. |
| 8. UAT, pilot, pelatihan, cutover rehearsal | Minggu 10–11 | UAT, pilot, pelatihan, simulasi migrasi dan rollback. | G8 — pengguna menerima sistem dan operasi siap. |
| 9. Go-live production | Minggu 12 | Final migration, deployment, smoke test, keputusan go/no-go. | G9 — production aktif dengan berita acara. |
| 10. Hypercare dan serah terima | Minggu 13–14 | Monitoring intensif, perbaikan, rekonsiliasi, knowledge transfer. | G10 — sistem stabil dan diterima tim operasional. |

**Catatan penjadwalan:** aktivitas desain rinci, penyiapan infrastruktur, dan penyusunan data migrasi dapat berjalan paralel dengan kontrol dependensi. Pengembangan tidak boleh mengambil keputusan kebijakan yang belum disetujui secara sepihak. Jika keputusan discovery terlambat, jadwal fase berikutnya harus digeser; jangan mengurangi cakupan pengujian untuk mempertahankan tanggal go-live.

---

# 6. WORK BREAKDOWN STRUCTURE (WBS) — TASK DETAIL

Format estimasi: minggu proyek (M1, M2, dst.). Estimasi per task merupakan alokasi indikatif, bukan durasi kalender tambahan yang selalu berurutan. Kolom PIC menyebut peran penanggung jawab utama; pihak reviewer ditulis pada verifikasi.

## Fase 0 — Inisiasi dan tata kelola proyek (Minggu 1)

**Tujuan:** memastikan mandat, tim, ruang lingkup awal, dan mekanisme kontrol proyek tersedia sebelum pekerjaan teknis dimulai.

| ID | Task | PIC utama | Dependensi | Output/bukti | Verifikasi selesai |
|---|---|---|---|---|---|
| GOV-01 | Mengadakan kickoff dengan sponsor, pengelola aset, keuangan, TI, dan perwakilan unit. | PM | — | Notulen, daftar hadir, keputusan awal. | Sponsor dan PO mengonfirmasi tujuan, batasan, dan jalur keputusan. |
| GOV-02 | Menyusun dan mengesahkan project charter: tujuan, scope awal, target, asumsi, anggaran/kapasitas, dan otoritas. | PM + PO | GOV-01 | Project charter versi terkendali. | Disetujui sponsor; ruang lingkup awal dinyatakan eksplisit. |
| GOV-03 | Menetapkan RACI, peran tim, pemilik proses, pemilik data, PIC unit, dan pengganti. | PM + PO | GOV-01 | RACI dan daftar kontak proyek. | Setiap keputusan dan deliverable memiliki satu accountable owner. |
| GOV-04 | Membuat project tracker, backlog awal, risk register, issue log, decision log, dan change log. | PM | GOV-02 | Board/tabel pengelolaan proyek. | Tim dapat menunjukkan cara update status, bukti, blocker, dan eskalasi. |
| GOV-05 | Menetapkan ritme kerja: daily check-in, weekly review, sprint demo, steering review, dan jalur eskalasi. | PM | GOV-03 | Kalender/agenda dan format laporan. | Jadwal diterima tim dan pemilik keputusan. |
| GOV-06 | Menginventarisasi akses, akun, repo, perangkat kerja, dan kebutuhan awal lingkungan. | Tech Lead + DevOps | GOV-03 | Daftar akses dan permintaan provisioning. | Tidak ada akun bersama; akses mengikuti least privilege. |

**Gerbang G0 — Inisiasi disetujui**

- [ ] Sponsor dan PO telah ditetapkan.
- [ ] Charter dan ruang lingkup awal disetujui.
- [ ] RACI, kanal komunikasi, dan jadwal rapat tersedia.
- [ ] Tracker, risk register, issue log, dan decision log aktif.
- [ ] PIC untuk aset, keuangan, TI, keamanan, dan unit pilot teridentifikasi.

**Pemeriksa G0:** Sponsor / Steering Committee dan PM.

## Fase 1 — Discovery, validasi kebutuhan, dan penetapan MVP (Minggu 1–2)

**Tujuan:** mengubah asumsi desain menjadi kebutuhan dan aturan yang benar-benar disepakati UNUGHA.

| ID | Task | PIC utama | Dependensi | Output/bukti | Verifikasi selesai |
|---|---|---|---|---|---|
| DIS-01 | Wawancara pimpinan, pengelola aset, keuangan, TI, unit kerja, teknisi, dan auditor sesuai kebutuhan. | BA | GOV-03 | Catatan wawancara dan daftar pain point. | PO memvalidasi cakupan pemangku kepentingan; catatan memiliki tanggal dan pemilik. |
| DIS-02 | Memetakan proses AS-IS dan TO-BE: penerimaan, registrasi, penempatan, mutasi, peminjaman, pemeliharaan, opname, penyesuaian, dan penghapusan. | BA + Asset Owner | DIS-01 | Diagram proses dan narasi prosedur. | Setiap proses memiliki aktor, input, keputusan, output, dan titik kontrol. |
| DIS-03 | Menetapkan definisi aset tetap, inventaris, barang habis pakai, aset kelompok/komponen, dan kriteria barang yang diberi label. | Asset Owner + Finance | DIS-01 | Kebijakan klasifikasi aset. | Persetujuan tertulis pengelola aset dan keuangan; kasus khusus terdokumentasi. |
| DIS-04 | Memvalidasi struktur organisasi, unit, fakultas/biro/lembaga, kampus, gedung, lantai, ruang, dan lokasi penyimpanan. | Asset Owner + PIC Unit | DIS-01 | Master struktur dan lokasi awal. | Sampel struktur dikonfirmasi unit; kode dan hierarki tidak ambigu. |
| DIS-05 | Memutuskan standar kode aset, QR/barcode, label, aturan serial number, serta kebutuhan printer/scanner. | Asset Owner + TI | DIS-03, DIS-04 | Spesifikasi asset tag dan contoh label. | Kode unik lintas unit, tidak bergantung pada nama unit yang mudah berubah, dan label dapat dipindai pada perangkat sasaran. |
| DIS-06 | Menyusun matriks role, lingkup data, hak lihat/ubah/ajukan/setujui, dan segregation of duties. | PO + BA + Security | DIS-01 | Matriks RBAC final dan matriks approval. | Uji skenario per role disetujui owner; pengusul tidak otomatis menjadi penyetuju transaksi yang sama. |
| DIS-07 | Memutuskan alur dan limit persetujuan untuk penerimaan, mutasi, peminjaman, pemeliharaan (bila perlu), penyesuaian, dan penghapusan. | PO + Asset Owner + Sponsor | DIS-02, DIS-06 | Approval matrix dan aturan limit. | Semua jalur persetujuan memiliki approver, delegasi, eskalasi, dan bukti keputusan. |
| DIS-08 | Menetapkan kebijakan keuangan: sumber nilai, kapitalisasi, masa manfaat, metode penyusutan, nilai residu, periode, dan cut-off. | Finance | DIS-03 | Keputusan tertulis modul finansial. | Finance menyetujui atau menyatakan modul keuangan/penyusutan ditunda dari MVP. |
| DIS-09 | Menginventarisasi sumber data lama, template spreadsheet, dokumen, label fisik, volume, pemilik, dan kualitas data. | Migration Lead + Unit PIC | DIS-04 | Data source inventory dan sampel data. | Setiap sumber memiliki owner, format, estimasi jumlah baris, akses, dan risiko. |
| DIS-10 | Menetapkan integrasi yang benar-benar dibutuhkan (SSO, keuangan, pengadaan, email) dan pemilik sistem eksternal. | PO + TI | DIS-01 | Daftar integrasi, owner, API/format, keputusan go/no-go. | Tidak ada integrasi dibangun tanpa persetujuan dan kontrak data. |
| DIS-11 | Menetapkan target NFR: pengguna serentak, p95 response, availability, RPO/RTO, jam layanan, browser, retensi, dan SLA dukungan. | TI + Sponsor + PO | DIS-01, DIS-09 | NFR baseline yang disahkan. | Angka target memiliki metode pengukuran, pengecualian, dan pemilik layanan. |
| DIS-12 | Menentukan cakupan MVP dan klasifikasi backlog M/S/L; menetapkan perlakuan untuk modul permintaan/pengadaan yang belum tercakup eksplisit pada FR. | PO + Sponsor | DIS-02 s.d. DIS-11 | MVP scope, backlog terprioritas, daftar out-of-scope. | Semua FR-01–FR-26 memiliki status: MVP, rilis berikutnya, atau tidak diimplementasikan beserta alasannya. |
| DIS-13 | Menyusun acceptance criteria tingkat fitur dan business scenario end-to-end. | BA + QA + PO | DIS-12 | Requirement backlog dengan acceptance criteria. | Kriteria dapat diuji, tidak menggunakan istilah subjektif tanpa definisi. |
| DIS-14 | Menyusun SRS dan traceability awal FR/NFR ke modul, proses, dan test case. | BA | DIS-12, DIS-13 | SRS dan requirement traceability matrix (RTM). | PO, TI, dan key user melakukan review; kebutuhan kritis tidak yatim tanpa test case. |

**Gerbang G1 — Kebutuhan dan kebijakan disetujui**

- [ ] Proses AS-IS/TO-BE disetujui pemilik proses.
- [ ] Klasifikasi aset, struktur master, lokasi, dan aturan kode ditetapkan.
- [ ] Matriks RBAC dan approval matrix ditandatangani/di-approve.
- [ ] Kebijakan finansial diputuskan; bila belum, penyusutan dinyatakan nonaktif untuk MVP.
- [ ] Sumber data lama terdaftar; pemilik data dan PIC unit tersedia.
- [ ] Scope MVP dan keputusan untuk fitur S/L terdokumentasi.
- [ ] NFR baseline dan acceptance criteria disetujui.
- [ ] SRS/RTM memiliki versi dan persetujuan.

**Pemeriksa G1:** PO, pengelola aset, keuangan, TI, sponsor; auditor/penjaminan mutu melakukan telaah sesuai mandat.

## Fase 2 — Desain teknis rinci dan prototipe (Minggu 3)

**Tujuan:** menyiapkan blueprint teknis yang cukup lengkap agar developer dapat membangun tanpa menafsirkan kebijakan sendiri.

| ID | Task | PIC utama | Dependensi | Output/bukti | Verifikasi selesai |
|---|---|---|---|---|---|
| DES-01 | Menetapkan arsitektur Next.js App Router + TypeScript pada Vercel dan Supabase (PostgreSQL/Auth/Storage), region, project separation, aliran data, dan deployment topology. | Solution Architect + TI | G1 | ADR, diagram arsitektur dan environment map. | TI menyetujui region, isolasi data, layanan, plan, risiko vendor, kapasitas, biaya, dan jalur pemulihan. |
| DES-02 | Menyusun ERD, normalisasi data, kamus data, relasi, foreign key, constraint, indeks, dan strategi histori. | DBA + Backend Lead | G1 | ERD dan data dictionary. | Review integritas: satu kode unik, histori assignment, tidak ada kehilangan histori transaksi, retensi data. |
| DES-03 | Menetapkan model aset tunggal vs kelompok/komponen, transaksi, status, transisi, dan kondisi. | BA + DBA + Asset Owner | DIS-03, DES-02 | State transition table dan aturan data. | Semua transisi valid/invalid diuji dengan contoh; tidak ada aset memiliki penempatan aktif ganda tanpa aturan khusus. |
| DES-04 | Merinci kontrak Route Handlers/Server Actions dan Supabase Data API/RPC: request/response, validasi, error, pagination, auth, RLS assumptions, dan versioning. | Backend Lead | DES-01, DES-02 | API spec/OpenAPI dan data access map. | Frontend, backend, QA, Security, dan TI menyetujui batas server/client serta otorisasi sebelum implementasi. |
| DES-05 | Membuat wireframe/prototipe dashboard, daftar aset, detail aset, registrasi, penerimaan, mutasi, pemeliharaan, opname, penghapusan, dan laporan. | UI/UX | G1 | Prototipe interaktif dan design system. | Key user menjalankan walkthrough; field wajib, pesan error, dan navigasi disetujui. |
| DES-06 | Menyusun desain workflow dan notifikasi: antrean persetujuan, penolakan, revisi, delegasi, jatuh tempo, dan eskalasi. | BA + Backend Lead | DIS-07 | Workflow specification. | Kasus happy path, reject, cancel, revise, timeout, dan approver tidak tersedia memiliki aturan. |
| DES-07 | Menyusun threat model khusus Vercel/Supabase: cookie session SSR, Auth, RLS + grants, secret/service key, Storage policies, signed URL, webhook, audit, backup database dan file. | Security + DevOps + DBA | DES-01, DIS-11 | Security design, RLS matrix, storage policy matrix, dan DR design. | Setiap tabel exposed memiliki rancangan RLS/grants; service-role key server-only; database dan Storage punya prosedur backup/restore terpisah. |
| DES-08 | Menyusun migration specification: template import, mapping, transform, validasi, duplicate handling, staging, log, dan rollback. | Migration Lead + DBA | DIS-09, DES-02 | Data mapping dan migration plan. | Contoh data dapat dipetakan; data ambigu masuk exception queue, bukan dipaksa valid. |
| DES-09 | Menyusun test strategy, test environment, test data, test case outline, severity, dan exit criteria. | QA Lead | DIS-13, DES-01–08 | Test strategy dan master test plan. | QA dan PO menyetujui cakupan FR/NFR, SIT, UAT, security, performance, dan recovery. |
| DES-10 | Menyusun runbook Vercel Git deployment, Preview/Production promotion, Supabase CLI migration approval, backup/restore database+Storage, monitoring, rollback aplikasi, dan prosedur koreksi schema. | DevOps + TI | DES-01, DES-07 | Deployment/release/rollback runbook. | Simulasi PR -> Preview -> approval -> Production dan database migration pada project non-production berhasil. |

**Gerbang G2 — Desain siap dibangun**

- [ ] ADR Vercel + Supabase disetujui TI, termasuk Next.js/TypeScript, region, ownership account, plan, dan pemisahan environment.
- [ ] RLS/grants matrix untuk seluruh tabel exposed dan storage.objects policy matrix direview Security/DBA.
- [ ] ERD dan kamus data disetujui DBA, backend, dan pemilik data.
- [ ] Status/transisi aset dan workflow disetujui pemilik proses.
- [ ] Prototipe disetujui key user.
- [ ] API contract dan strategi migrasi tersedia.
- [ ] Security design, test strategy, release plan, serta backup/DR design direview.
- [ ] Semua keputusan terbuka memiliki owner dan tanggal target; tidak ada keputusan kritis yang disamarkan sebagai asumsi implementasi.

**Pemeriksa G2:** PO, Solution Architect/TI, DBA, QA Lead, Security, Asset Owner, Finance sesuai cakupan.

## Fase 3 — Fondasi engineering, DevOps, dan keamanan dasar (Minggu 3–4)

**Tujuan:** menyiapkan jalur engineering yang dapat diulang, aman, dan konsisten di development, testing/UAT, serta production.

| ID | Task | PIC utama | Dependensi | Output/bukti | Verifikasi selesai |
|---|---|---|---|---|---|
| FND-01 | Membuat repository, struktur proyek, branching strategy, pull request template, coding standard, dan aturan commit. | Tech Lead | G2 | Repo dan engineering guideline. | PR contoh melalui review; branch protection aktif. |
| FND-02 | Menyiapkan CI pipeline: lint, static checks, unit test, build, dependency scan dasar. | DevOps + Developer | FND-01 | CI workflow. | Pipeline berhasil pada PR dan memblok merge jika pemeriksaan wajib gagal. |
| FND-03 | Membuat Vercel Local/Preview/Production dan Supabase project terpisah untuk local/dev, Preview-UAT, dan Production; petakan env vars, redirect URL, CORS, bucket, dan domain per environment. | DevOps + TI | G2 | Environment inventory, project refs, dan env map (tanpa secret). | Preview hanya memakai Supabase non-production; Production hanya memakai Supabase production; credential tidak tercampur. |
| FND-04 | Mengonfigurasi Vercel Environment Variables per target dan Supabase secrets; pisahkan publishable key dari secret/service_role key; siapkan domain, TLS, Auth redirect, privileged access, dan proteksi Preview. | DevOps + Security | FND-03 | Env var inventory, access record, domain/TLS evidence. | Secret/service_role tidak memakai prefix NEXT_PUBLIC_, tidak muncul di bundle/client/log/Git; perubahan env diuji melalui redeploy. |
| FND-05 | Menginisialisasi Supabase CLI/local stack; membuat supabase/config.toml, migrations/, seed, tests/, generated TypeScript types, dan prosedur apply migration ke non-production. | DBA + Backend Lead | DES-02, FND-03 | Supabase project structure dan SQL migrations di Git. | Local reset dari kosong dan upgrade dari versi sebelumnya lulus; CI mendeteksi migration drift; data production tidak digunakan sebagai seed. |
| FND-06 | Membangun kerangka Next.js App Router: Route Handlers/Server Actions, service/domain layer, Supabase server client, validasi, pagination, error handling, correlation ID, dan health check. | Backend Lead | DES-04, FND-01 | Next.js application/API skeleton. | Route test, typecheck, auth guard, error format, dan log redaction lulus pada Vercel Preview. |
| FND-07 | Membangun Next.js UI shell, layout, protected routes, komponen form/tabel, dashboard, toast/error states, dan QR camera flow responsif. | Frontend Lead | DES-05, FND-01 | App shell Next.js dan UI component baseline. | Review UI dan browser; client bundle tidak mengandung secret; route protection diverifikasi server-side. |
| FND-08 | Mengimplementasikan Supabase Auth pada Next.js dengan @supabase/ssr dan cookie-based session; siapkan browser/server client terpisah, middleware/proxy sesuai versi Next.js, callback, reset, dan logout. | Backend + Frontend | DIS-06, FND-06 | Supabase Auth integration. | Uji login/logout, refresh token, PKCE/callback, expired/invalid session, user disabled, redirect allowlist; versi package dipin dan flow regression-tested. |
| FND-09 | Membangun role bisnis dan scope unit/lokasi pada schema Supabase; aktifkan RLS + grants untuk seluruh tabel exposed dan storage.objects; gabungkan UI gating dengan server-side authorization. | Backend + Security + DBA | DIS-06, FND-05, FND-08 | Role schema, SQL policies, policy tests, permission map. | Uji allow/deny per operasi dan role lewat UI, Data API langsung, manipulasi ID, anon, dan user lintas unit; RLS tidak boleh bergantung pada UI. |
| FND-10 | Membangun audit trail pada PostgreSQL untuk aktor/JWT user, waktu UTC dan tampilan Asia/Jakarta, aksi, objek, before/after, reason, transaction/request ID; lindungi log dengan grants/RLS dan trigger/service terkontrol. | Backend + DBA | DES-07, FND-05 | Audit event schema/function dan audit service. | Perubahan kritis menghasilkan satu audit event; authenticated user tidak dapat mengubah/menghapus log; tidak ada token/secret/PII berlebihan. |
| FND-11 | Membuat private Supabase Storage buckets, object path convention, attachments metadata, storage.objects RLS policies, signed URL expiry, direct upload, checksum, dan prosedur orphan cleanup. | Backend + Security | DES-07, FND-03, FND-09 | Bucket/policy migrations, storage upload/download service. | Uji list/upload/download/update/delete anonim, lintas unit, signed URL expiry, MIME spoof, file size, malicious filename, checksum dan restore objek. |
| FND-12 | Mengaktifkan Vercel deployment/function logs dan Supabase Auth/Storage/Postgres/Edge/Cron logs; konfigurasi alert, log retention, request correlation, dan usage/billing thresholds. | DevOps + TI | FND-03, FND-06 | Monitoring dashboard, alert matrix, logging policy. | Simulasi function error, auth failure, database saturation, storage quota/job failure menghasilkan alert; log tidak membocorkan secret. |

**Gerbang G3 — Fondasi platform lulus**

- [ ] Build otomatis berjalan dan pull request direview.
- [ ] Vercel Local/Preview/Production dan Supabase non-production/production terpisah; Preview tidak pernah mengakses production.
- [ ] Supabase CLI migrations dan SQL policy tests berjalan di CI; schema tidak diubah ad-hoc di production.
- [ ] Deploy awal ke testing dapat diulang.
- [ ] Autentikasi, RBAC, audit log, storage, monitoring, dan backup dasar tersedia.
- [ ] Uji RLS/grants lintas unit gagal sesuai ekspektasi untuk query UI, Data API, RPC, dan Storage.
- [ ] Private bucket dan signed URL diuji; service_role key tidak berada pada client bundle.
- [ ] Tidak ada secret atau data produksi pada repository maupun log.

**Pemeriksa G3:** Tech Lead, DevOps/TI, Security, QA Lead.

## Fase 4 — Pengembangan modul inti aset (Minggu 4–6)

**Tujuan:** menyelesaikan kemampuan inti pengelolaan register aset dan alur penerimaan sampai penempatan/mutasi.

| ID | Task | PIC utama | Dependensi | Output/bukti | Verifikasi selesai |
|---|---|---|---|---|---|
| CORE-01 | Membangun master organisasi/unit dan hierarki organisasi. | Backend + Frontend | FND-05, FND-09 | CRUD master organisasi. | Uji parent-child, unit nonaktif, perubahan struktur, dan batas akses per unit. |
| CORE-02 | Membangun master lokasi: kampus, gedung, lantai, ruang, gudang, dan parent location. | Backend + Frontend | FND-05 | CRUD lokasi. | Validasi hierarki dan kode; aset tidak dapat ditempatkan ke lokasi nonaktif tanpa aturan pengecualian. |
| CORE-03 | Membangun master kategori, jenis, atribut wajib, dan kondisi aset. | Backend + Frontend | DIS-03, FND-05 | Master kategori/jenis. | Uji kategori berbeda memunculkan field yang tepat dan validasi konsisten di server. |
| CORE-04 | Membangun master vendor dan sumber dana sesuai kebutuhan yang disetujui. | Backend + Frontend | G1, FND-05 | Master vendor/sumber dana. | Duplikasi dan data tidak valid dicegah; perubahan memiliki audit trail. |
| CORE-05 | Membangun administrasi pengguna, role, lingkup unit/lokasi, aktivasi/nonaktif akun. | Backend + Frontend | FND-08, FND-09 | User and role administration. | Uji matrix semua role dan kasus akun nonaktif; perubahan role tercatat. |
| CORE-06 | Membangun registrasi aset dengan draft, validasi field, spesifikasi, sumber perolehan, nilai, kondisi, unit, lokasi, dan penanggung jawab. | Backend + Frontend | CORE-01–05 | Form registrasi dan draft asset. | Uji semua field wajib/opsional dan kasus kategori; data disimpan konsisten dengan ERD. |
| CORE-07 | Membangun generator kode aset unik dan QR/barcode; pastikan kode tidak dipakai ulang setelah aset dihapus. | Backend + Frontend | DIS-05, CORE-06 | Asset code service, QR/barcode, print layout. | Uji duplikasi, concurrent registration, retry, deleted code, dan scan label. Constraint unik berada di database, bukan hanya UI. |
| CORE-08 | Membangun dokumen aset: foto, faktur, BAST, garansi, kontrak, dokumen hibah, dan metadata. | Backend + Frontend | FND-11, CORE-06 | Attachment module. | Uji permission, file invalid, ukuran, checksum, dan relasi lampiran ke aset/transaksi. |
| CORE-09 | Membangun penerimaan aset: pencocokan dokumen, pemeriksaan fisik, validasi, approval, dan aktivasi. | Backend + Frontend | DIS-07, CORE-06–08 | Receiving workflow. | Uji alur diterima/ditolak/revisi; aset tidak aktif sebelum verifikasi/approval final. |
| CORE-10 | Membangun histori penempatan dan penanggung jawab (assignment history). | Backend + DBA | DES-02, DES-03, CORE-06 | Assignment history. | Setiap perubahan menghasilkan periode awal/akhir; hanya satu assignment aktif per aset kecuali pengecualian yang disetujui. |
| CORE-11 | Membangun mutasi antar unit/lokasi/penanggung jawab dengan approval dan dokumen serah terima. | Backend + Frontend | CORE-09, CORE-10, DIS-07 | Transfer workflow. | Uji asal/tujuan, tanggal efektif, alasan, approval, rollback/reject, histori lama tidak hilang. |
| CORE-12 | Membangun pencarian aset berdasarkan kode, nama, serial, kategori, lokasi, unit, status, dan penanggung jawab. | Backend + Frontend | CORE-06 | Search API and UI. | Uji kombinasi filter, pagination, index, pembatasan lingkup data, dan hasil kosong. |
| CORE-13 | Membangun detail aset yang menampilkan ringkasan, keuangan (sesuai otorisasi), histori, dokumen, dan tindakan yang tersedia. | Frontend + Backend | CORE-06–12 | Asset detail page. | Review key user; data tampil sesuai role dan state aset. |
| CORE-14 | Menyediakan dashboard operasional minimum: jumlah aset, status/kondisi, transaksi tertunda, dan distribusi unit/lokasi. | Frontend + Backend | CORE-01–13 | Dashboard v1. | Cocokkan angka dashboard dengan query laporan register pada dataset uji yang sama. |

**Gerbang G4 — Modul inti aset lulus**

- [ ] Master organisasi/lokasi/kategori dapat dikelola sesuai role.
- [ ] Aset dapat diregistrasi, diterima, diberi kode unik, label, dokumen, lokasi, dan penanggung jawab.
- [ ] Mutasi mengubah lokasi aktif tetapi mempertahankan histori.
- [ ] Pencarian dan detail aset mematuhi RBAC.
- [ ] Audit trail mencatat aktivitas master dan transaksi inti.
- [ ] Demo end-to-end penerimaan → registrasi → aktivasi → mutasi berhasil.
- [ ] Unit test dan integration test untuk aturan kode, assignment, dan approval lulus.

**Pemeriksa G4:** PO, pengelola aset, QA, backend/database lead, dan key user.

## Fase 5 — Pengembangan transaksi operasional, laporan, dan fungsi lanjutan (Minggu 7–8)

**Tujuan:** menyelesaikan alur operasional yang diperlukan untuk menjalankan inventaris aset secara berkelanjutan.

| ID | Task | PIC utama | Dependensi | Output/bukti | Verifikasi selesai |
|---|---|---|---|---|---|
| OPS-01 | Membangun pengajuan dan pengembalian pinjam aset bila FR-11 disetujui masuk MVP. | Backend + Frontend | DIS-12, CORE-09 | Loan workflow. | Uji pemohon, approver, tanggal jatuh tempo, status, kondisi keluar/kembali, keterlambatan, dan larangan transaksi konflik. |
| OPS-02 | Membangun permintaan pemeliharaan, penugasan teknisi/vendor, work order, diagnosis, tindakan, biaya, dan hasil. | Backend + Frontend | CORE-13 | Maintenance module. | Uji status aset saat perbaikan, biaya, lampiran, close work order, dan histori servis. |
| OPS-03 | Membangun jadwal servis dan pengingat masa garansi bila FR-13 disetujui. | Backend + Frontend | OPS-02 | Maintenance reminders. | Uji tanggal, zona waktu, penerima, duplikasi notifikasi, dan kasus jadwal dibatalkan. |
| OPS-04 | Membangun sesi stock opname: periode, cakupan unit/lokasi, petugas, dan daftar aset yang diharapkan. | Backend + Frontend | CORE-02, CORE-06, CORE-07 | Stocktake session. | Uji scope sesi, duplikasi item, akses petugas, dan aset di luar cakupan. |
| OPS-05 | Membangun pemindaian QR/barcode dan input pemeriksaan: ditemukan, lokasi aktual, kondisi, penanggung jawab, dan catatan. | Frontend + Backend | OPS-04, CORE-07 | Scan/check interface. | Uji kamera/perangkat, input manual fallback, scan berulang, offline/weak connection sesuai keputusan desain. |
| OPS-06 | Membangun klasifikasi hasil opname: cocok, beda lokasi, beda penanggung jawab, rusak, tidak ditemukan, dan aset tidak terdaftar. | Backend + Frontend | OPS-05 | Reconciliation findings. | Cocokkan jumlah expected, scanned, mismatch, missing, dan unregistered dengan dataset uji. |
| OPS-07 | Membangun transaksi penyesuaian data yang membutuhkan alasan, bukti, dan persetujuan. | Backend + Frontend | OPS-06, DIS-07 | Adjustment workflow. | Data sebelum/sesudah terekam; koreksi tidak menimpa histori tanpa jejak. |
| OPS-08 | Membangun workflow penghapusan: usulan, bukti, verifikasi, persetujuan, tanggal efektif, dan status akhir. | Backend + Frontend | DIS-07, CORE-13 | Disposal workflow. | Uji aset dengan transaksi terbuka, reject, approve, status akhir; riwayat tetap tersedia dan kode tidak digunakan kembali. |
| OPS-09 | Membangun laporan register, per unit, per lokasi, kondisi, mutasi, pemeliharaan, stock opname, dan penghapusan. | Backend + Frontend | CORE-14, OPS-02–08 | Report suite. | Angka direkonsiliasi ke query sumber; filter, periode, total, dan pembatasan akses diverifikasi. |
| OPS-10 | Membangun ekspor XLSX/CSV/PDF dan pembatasan ekspor data sesuai role. | Backend + Frontend | OPS-09, FND-09 | Export module. | Uji isi file, encoding, filter, volume besar, permission, serta audit aktivitas ekspor. |
| OPS-11 | Membangun notifikasi status approval, jatuh tempo, dan pemeliharaan bila FR-22 disetujui. | Backend + DevOps | DES-06 | Notification service. | Uji penerima, template, kegagalan pengiriman, retry, idempotency, dan audit. |
| OPS-12 | Membangun atribut finansial dan penyusutan hanya berdasarkan keputusan tertulis Finance. | Backend + Finance + QA | DIS-08, DES-02 | Financial asset module (opsional). | Test calculation dibandingkan contoh manual yang ditandatangani Finance; periode dan parameter dikunci sesuai kebijakan. |
| OPS-13 | Menyediakan antarmuka mobile/responsive untuk pemeriksaan lapangan bila FR-26 disetujui. | Frontend | DES-05, OPS-05 | Mobile field interface. | Uji perangkat nyata, ukuran layar, kamera, jaringan, dan fallback manual. |
| OPS-14 | Membangun endpoint API integrasi hanya untuk sistem eksternal yang telah disetujui. | Backend + TI | DIS-10, DES-04 | API integration package. | Contract test, autentikasi, rate limit, logging, idempotency, dan persetujuan pemilik sistem. |
| OPS-15 | Menyelesaikan laporan audit trail, pengecualian, dan indikator KPI baseline. | Backend + Frontend | FND-10, OPS-09 | Audit/KPI reports. | Auditor memeriksa keterlacakan sampel dari perubahan sampai bukti transaksi. |

**Gerbang G5 — Modul operasional MVP selesai**

- [ ] FR wajib yang disepakati terimplementasi.
- [ ] Stock opname menghasilkan klasifikasi temuan yang dapat ditindaklanjuti.
- [ ] Pemeliharaan, penghapusan, penyesuaian, dan transaksi lain menjaga histori.
- [ ] Laporan/ekspor konsisten dengan data sumber dan hak akses.
- [ ] Fitur S/L yang ditunda memiliki alasan, owner, prioritas, dan target rilis.
- [ ] Jika penyusutan aktif, contoh hitung telah disetujui Finance.

**Pemeriksa G5:** PO, pengelola aset, QA, Finance untuk modul finansial, dan auditor untuk laporan audit.

## Fase 6 — Migrasi data dan integrasi (Minggu 8–9)

**Tujuan:** memastikan data awal masuk ke sistem baru secara terkendali, dapat direkonsiliasi, dan tidak menghilangkan asal-usul data.

| ID | Task | PIC utama | Dependensi | Output/bukti | Verifikasi selesai |
|---|---|---|---|---|---|
| MIG-01 | Mengumpulkan sumber data aset dan membuat salinan kerja yang tidak mengubah sumber asli. | Migration Lead + Unit PIC | DIS-09 | Source inventory, data extract, checksum bila relevan. | Pemilik sumber menyetujui snapshot dan jumlah baris awal. |
| MIG-02 | Melakukan profiling: jumlah record, kolom kosong, duplikasi, format tanggal/nilai, kategori/lokasi, serial, dan konsistensi unit. | Data Analyst | MIG-01 | Profil kualitas data. | Hasil profiling dapat direproduksi; setiap anomali memiliki kategori. |
| MIG-03 | Menyusun mapping field lama ke skema baru serta aturan normalisasi dan transformasi. | Migration Lead + DBA + Asset Owner | MIG-02, DES-08 | Mapping workbook/data dictionary mapping. | Sampel mapping disetujui pengelola aset; field tak dikenal tidak dibuang tanpa keputusan. |
| MIG-04 | Membersihkan data dan menangani duplicate, nilai kosong, kategori tidak valid, kode lama, dan lokasi ambigu. | Unit PIC + Migration Lead | MIG-03 | Cleaned dataset dan exception register. | Setiap koreksi memiliki sumber/approval; data tidak diketahui ditandai perlu verifikasi. |
| MIG-05 | Menyiapkan staging import, validasi referensi, unique constraint, error report, re-run, dan rollback. | DBA + Backend | DES-08, FND-05 | Import pipeline. | Uji file valid/invalid, duplikat, referensi tidak ada, import parsial, dan re-run tanpa record ganda. |
| MIG-06 | Melakukan trial import ke testing/UAT dan menghasilkan laporan sukses/gagal/duplikat/pengecualian. | Migration Lead | MIG-05 | Trial import report. | Jumlah baris input = berhasil + gagal + dikarantina sesuai klasifikasi; tidak ada record hilang tanpa penjelasan. |
| MIG-07 | Melakukan rekonsiliasi per unit/lokasi dan verifikasi sampel terhadap bukti fisik/dokumen. | Asset Owner + Unit PIC + QA | MIG-06 | Rekonsiliasi dan daftar temuan. | Pemilik unit menandatangani data yang diverifikasi; temuan material diselesaikan atau disetujui sebagai pengecualian. |
| MIG-08 | Menetapkan legacy_code, generate code baru, dan mencetak/menempel label sesuai strategi konversi. | Asset Owner + Migration Lead | DIS-05, MIG-07 | Cross-reference kode lama-baru dan label. | Scan QR/barcode mengarah ke aset yang benar; kode lama tetap dapat ditelusuri. |
| MIG-09 | Menjalankan integrasi SSO/keuangan/pengadaan/email yang disetujui; bila belum siap, siapkan proses manual terkendali. | TI + Backend | DIS-10, DES-04 | Integration test report atau prosedur manual. | Pemilik sistem eksternal menyetujui transaksi/data uji; akses dan kegagalan integrasi ditangani. |
| MIG-10 | Menyiapkan cutover migration runbook, freeze window, backup, delta import, validasi akhir, dan PIC rekonsiliasi. | Migration Lead + PM + DBA | MIG-07–09 | Cutover runbook. | Simulasi cutover dilakukan dan durasi aktual dicatat; rollback path jelas. |

**Gerbang G6 — Migrasi uji layak**

- [ ] Sumber data, jumlah record, mapping, dan aturan transformasi terdokumentasi.
- [ ] Duplikasi dan data ambigu ditangani dengan aturan yang disetujui.
- [ ] Legacy code dapat ditelusuri ke kode baru.
- [ ] Hasil trial import direkonsiliasi; tidak ada kehilangan record tanpa penjelasan.
- [ ] Exception register memiliki PIC dan keputusan tindak lanjut.
- [ ] Unit terkait menyetujui sampel data dan laporan rekonsiliasi.
- [ ] Integrasi eksternal lolos contract test atau digantikan prosedur manual yang disetujui.
- [ ] Cutover runbook dan rollback plan siap.

**Pemeriksa G6:** Asset Owner, Migration Lead, DBA, QA, PIC Unit, Finance bila data finansial terlibat.

## Fase 7 — System Integration Test (SIT), keamanan, performa, dan recovery (Minggu 9–10)

**Tujuan:** membuktikan bahwa sistem berjalan sebagai satu kesatuan dan memenuhi target mutu yang telah disahkan.

| ID | Task | PIC utama | Dependensi | Output/bukti | Verifikasi selesai |
|---|---|---|---|---|---|
| TST-01 | Menyelesaikan RTM: setiap FR/NFR ke test case, test data, hasil, dan defect. | QA Lead | SRS, DES-09 | RTM final. | Tidak ada kebutuhan MVP tanpa test case dan bukti eksekusi. |
| TST-02 | Menjalankan unit test untuk validasi, generator kode, aturan status, approval, assignment, perhitungan, dan hak akses. | Developer + QA | Fase 4–6 | Unit test report. | Semua test kritis lulus; test failure diperbaiki dan diulang. |
| TST-03 | Menjalankan integration test Next.js pada Vercel Preview dengan Supabase Auth, Data API, Postgres functions, Storage, Edge Functions/Cron, email/SSO/API bila ada. | QA + Developer | Fase 4–6 | Integration test report. | Auth cookie/session konsisten; transaksi atomik; Storage permission benar; retry/failure tidak menghasilkan duplikasi; environment Preview tidak menyentuh production. |
| TST-04 | Menjalankan end-to-end scenario penerimaan → register → label → penempatan → mutasi → pemeliharaan → opname → penyesuaian/penghapusan. | QA + Key User | TST-01–03 | E2E test report. | Hasil tiap langkah cocok dengan proses disetujui; histori dan audit dapat ditelusuri. |
| TST-05 | Menguji RBAC, grants, PostgreSQL RLS dan storage.objects policies untuk seluruh role/unit/lokasi melalui UI, Supabase Data API, RPC, dan pemanggilan langsung dengan JWT/anon. | Security + QA + DBA | FND-09 | RLS/grants/storage policy test report. | Seluruh skenario allow/deny sesuai matriks; user tidak dapat mengubah role sendiri atau membaca file unit lain; service key tidak tersedia di browser. |
| TST-06 | Menguji keamanan: autentikasi, sesi, brute force protection, input validation, injection, upload file, CSRF/XSS sesuai stack, dependency, konfigurasi, dan audit. | Security | FND-04, FND-08–11 | Security test report. | Tidak ada temuan kritis/tinggi terbuka tanpa penerimaan risiko tertulis; semua perbaikan diuji ulang. |
| TST-07 | Menjalankan performance/load test pada beban dan volume yang telah disepakati. | QA + DevOps | DIS-11, TST-03 | Performance report. | Target response time dan concurrency yang disahkan terpenuhi; bottleneck dan kapasitas dicatat. |
| TST-08 | Menguji kompatibilitas browser, desktop/mobile, layout, keyboard, label, kontras, dan accessibility dasar. | QA + UI/UX | DES-05 | Compatibility/accessibility report. | Tidak ada blocker usability; perangkat dan browser sasaran tercatat. |
| TST-09 | Menguji laporan dan ekspor: filter, total, periode, konsistensi, file corrupt, akses tidak sah, dan volume. | QA + Finance/Aset | OPS-09, OPS-10 | Report reconciliation test. | Total cocok dengan dataset sumber yang telah disetujui. |
| TST-10 | Menguji restore Supabase Postgres dan Supabase Storage secara terpisah lalu rekonsiliasi metadata-objek; uji backup off-site/logical/PITR sesuai plan dan pulihkan konfigurasi aplikasi. | DBA + DevOps + Security | FND-12, DES-07 | Recovery test report database + Storage + deployment config. | Restore ke project non-production berhasil; object count/checksum, referential integrity, unduhan, RPO/RTO aktual dan downtime dibuktikan. |
| TST-11 | Melakukan regression test setelah perbaikan defect dan sebelum UAT. | QA | TST-02–10 | Regression report. | Perbaikan tidak merusak fitur yang sebelumnya lulus. |
| TST-12 | Melakukan review code, dependency, konfigurasi production, dan kesiapan operasional. | Tech Lead + Security + DevOps | Semua fase | Technical readiness review. | Checklist review ditutup atau memiliki risk acceptance tertulis. |

**Gerbang G7 — Siap UAT**

- [ ] RTM mencakup seluruh kebutuhan MVP.
- [ ] Semua skenario E2E kritis lulus.
- [ ] Tidak ada defect Severity 1/2 terbuka.
- [ ] Temuan keamanan kritis/tinggi telah diperbaiki atau memiliki risk acceptance resmi yang eksplisit dan disetujui otoritas yang tepat.
- [ ] Performance test dan volume uji memenuhi target yang telah disahkan.
- [ ] Backup/restore database dan objek Supabase Storage diuji terpisah lalu direkonsiliasi; hasil RPO/RTO terdokumentasi.
- [ ] Laporan dan ekspor direkonsiliasi.
- [ ] QA merekomendasikan UAT secara tertulis.

**Pemeriksa G7:** QA Lead, Security, TI/DevOps, PO, dan pemilik proses.

## Fase 8 — UAT, pilot, pelatihan, dan cutover rehearsal (Minggu 10–11)

**Tujuan:** memastikan sistem dapat digunakan oleh pengguna kampus pada proses nyata yang dipilih, sekaligus menyiapkan organisasi untuk beralih.

| ID | Task | PIC utama | Dependensi | Output/bukti | Verifikasi selesai |
|---|---|---|---|---|---|
| UAT-01 | Memilih unit pilot yang mewakili variasi lokasi dan jenis aset; menunjuk key user dan PIC. | PO + Asset Owner | G7 | Keputusan unit pilot dan daftar peserta. | Sponsor/pemilik proses menyetujui pilot dan cakupannya. |
| UAT-02 | Menyiapkan test script UAT berbasis proses harian dan hak akses masing-masing role. | BA + QA + Key User | TST-01 | UAT scripts dan data uji. | Pengguna bisnis menyetujui skenario dan expected result. |
| UAT-03 | Melaksanakan UAT: registrasi/penerimaan, pencarian, mutasi, pemeliharaan, opname, penyesuaian, penghapusan, laporan, dan administrasi. | Key User + QA | UAT-02 | UAT execution log. | Setiap skenario memiliki hasil pass/fail, bukti, nama penguji, tanggal, dan komentar. |
| UAT-04 | Mengelola defect UAT, retest, regression, dan keputusan waiver. | QA + Developer + PO | UAT-03 | Defect log dan retest evidence. | Defect P1/P2 ditutup; P3 yang ditunda disetujui tertulis dan memiliki workaround/owner. |
| UAT-05 | Menjalankan pilot terbatas dengan data yang telah direkonsiliasi dan mengumpulkan feedback pengguna. | Asset Owner + PIC Unit | UAT-03 | Pilot report dan daftar perbaikan. | Tidak ada kesalahan data/transaksi material yang tidak tertangani; PO menyetujui hasil pilot. |
| UAT-06 | Menyusun SOP operasional dan panduan untuk admin, pengelola aset, unit, teknisi, keuangan, dan auditor. | BA + PO + TI | Fase 4–7 | SOP dan user guide. | Setiap role dapat menyelesaikan tugas umum menggunakan panduan. |
| UAT-07 | Melatih admin sistem, pengelola aset, key user, approver, dan petugas opname. | Trainer + Asset Owner | UAT-06 | Materi, daftar hadir, hasil evaluasi/latihan. | Peserta kunci berhasil menyelesaikan skenario praktik; daftar peserta yang belum lulus ditindaklanjuti. |
| UAT-08 | Menyiapkan service desk, kanal laporan insiden, kategori prioritas, jadwal dukungan, dan escalation tree. | PM + TI | GOV-03 | Support model dan kontak eskalasi. | Uji simulasi tiket P1/P2 dan waktu respons sesuai SLA yang disetujui. |
| UAT-09 | Melakukan rehearsal migrasi final dan deployment ke staging dengan durasi tercatat. | Migration Lead + DevOps | MIG-10, TST-10 | Rehearsal report. | Langkah, durasi, hasil validasi, dan rollback dapat dilakukan sesuai runbook. |
| UAT-10 | Menyiapkan cutover communication, freeze window, rencana label, jadwal PIC unit, dan rencana fallback manual. | PM + PO + Unit PIC | UAT-05, UAT-08, UAT-09 | Cutover communication plan. | Semua pihak terdampak mengetahui waktu, tindakan, kontak, dan prosedur saat gangguan. |

**Gerbang G8 — UAT dan operasi siap**

- [ ] Berita acara UAT ditandatangani PO/pemilik proses dan perwakilan pengguna.
- [ ] Tidak ada defect Severity 1/2 terbuka; defect lain yang ditunda disetujui tertulis.
- [ ] Pilot diterima dan temuan material ditutup.
- [ ] SOP, panduan, materi, dan pelatihan tersedia.
- [ ] Admin dan key user inti telah dilatih.
- [ ] Support model, eskalasi, dan jadwal dukungan disepakati.
- [ ] Simulasi migrasi dan rollback berhasil.
- [ ] Cutover communication plan disetujui.

**Pemeriksa G8:** PO, pengelola aset, key user pilot, QA Lead, TI, dan sponsor.

## Fase 9 — Production readiness dan go-live (Minggu 12)

**Tujuan:** meluncurkan sistem dengan kontrol perubahan, migrasi final, validasi operasional, dan keputusan go/no-go yang eksplisit.

| ID | Task | PIC utama | Dependensi | Output/bukti | Verifikasi selesai |
|---|---|---|---|---|---|
| PRD-01 | Mengadakan production readiness review seluruh gate G0–G8 dan checklist Lampiran G desain. | PM + QA | G8 | Production readiness checklist. | Semua item pass atau exception diterima tertulis oleh pemilik risiko. |
| PRD-02 | Membekukan perubahan fitur; membuat release candidate, tag versi, release notes, dan artefak build. | Tech Lead + DevOps | PRD-01 | Release candidate dan release notes. | Artefak cocok dengan commit yang lulus test; perubahan pasca-freeze lewat change control. |
| PRD-03 | Menyiapkan Vercel Production project/domain/TLS/protected branch/env vars dan Supabase production project/region/DB/Auth/Storage/RLS/backup/logging/admin access. | DevOps + TI + Security | FND-03, FND-04, TST-12 | Production configuration record dan environment map. | Production hanya memakai resource production; secrets tervalidasi server-only; callback/domain, RLS dan private buckets lulus review. |
| PRD-04 | Menjalankan pre-cutover backup dan mengunci/snapshot sumber data sesuai kesepakatan. | DBA + Migration Lead | UAT-09 | Backup evidence dan source freeze record. | Backup tervalidasi dan sumber data tidak berubah tanpa pencatatan. |
| PRD-05 | Melaksanakan final migration sesuai runbook, termasuk delta data, kode aset, lampiran, dan mapping legacy. | Migration Lead + DBA + Unit PIC | PRD-04 | Final migration report. | Jumlah record dan lampiran direkonsiliasi; exception tercatat; owner menandatangani hasil. |
| PRD-06 | Melakukan validasi data production: hitung record, cek uniqueness, referential integrity, status, sampel aset, scan QR, dan laporan. | QA + Asset Owner + DBA | PRD-05 | Production data validation report. | Tidak ada duplikasi kode; tidak ada foreign key yatim; sampel cocok dengan dokumen/fisik yang ditentukan. |
| PRD-07 | Menjalankan release pada Vercel Production dari commit/tag yang telah lulus UAT; apply Supabase production migration dalam change window setelah backup dan approval; validasi smoke/health check. | DevOps + Tech Lead + DBA | PRD-02, PRD-03, PRD-04 | Vercel deployment ID, Supabase migration log, release record. | Commit/artefak sama dengan yang diuji; migration sukses dan kompatibel; tidak ada error kritis; rollback/forward-fix siap. |
| PRD-08 | Menjalankan smoke test production: login per role, dashboard, pencarian, detail, transaksi inti, dokumen, laporan, audit, backup. | QA + Key User + TI | PRD-06, PRD-07 | Smoke test report. | Skenario kritis lulus menggunakan akun dan data production yang sah. |
| PRD-09 | Mengadakan rapat go/no-go berdasarkan hasil, risiko residual, kesiapan support, dan persetujuan pemilik layanan. | Sponsor + PO + TI + QA | PRD-01–08 | Notulen go/no-go. | Keputusan eksplisit: GO atau NO-GO; penanggung jawab dan alasan tercatat. |
| PRD-10 | Mengumumkan sistem aktif, membuka akses secara bertahap, dan mengaktifkan jadwal hypercare. | PM + TI + Asset Owner | PRD-09 (GO) | Pengumuman go-live dan daftar pengguna aktif. | Pengguna sasaran dapat masuk; kanal support menerima tiket; pihak terkait mengetahui status layanan. |

### Checklist keputusan GO / NO-GO

**Wajib PASS sebelum GO:**

- [ ] G0 sampai G8 telah disetujui.
- [ ] Release candidate yang akan dipasang sama dengan build yang diuji.
- [ ] Tidak ada defect Severity 1/2 terbuka.
- [ ] Tidak ada kerentanan kritis terbuka tanpa keputusan risk acceptance yang sah.
- [ ] Production backup berhasil dan prosedur rollback dipahami.
- [ ] Migrasi final selesai dan rekonsiliasi disetujui.
- [ ] Smoke test production lulus.
- [ ] Monitoring, alert, log, dan support desk aktif.
- [ ] Admin, approver, dan PIC kunci tersedia saat cutover.
- [ ] SOP, kontak eskalasi, dan komunikasi gangguan siap.
- [ ] Sponsor/pemilik layanan, PO, TI, dan QA menyetujui keputusan GO.

**Kondisi NO-GO/rollback:** kehilangan atau korupsi data, akses lintas unit yang tidak sah, transaksi inti tidak dapat diproses, generator kode duplikat, backup/restore tidak dapat dibuktikan, kegagalan smoke test kritis, atau insiden keamanan yang belum terkendali. PM memimpin eskalasi; Tech Lead/DevOps menjalankan rollback sesuai runbook setelah keputusan otoritas yang ditetapkan.

**Pemeriksa G9:** Sponsor/pemilik layanan, PO, TI/DevOps, QA Lead, Security, Asset Owner, dan Finance bila modul keuangan aktif.

## Fase 10 — Hypercare, stabilisasi, dan serah terima (Minggu 13–14)

**Tujuan:** mengawal penggunaan awal, memastikan kualitas data/transaksi, menutup masalah prioritas, dan menyerahkan sistem ke pengelola operasional.

| ID | Task | PIC utama | Dependensi | Output/bukti | Verifikasi selesai |
|---|---|---|---|---|---|
| HYP-01 | Menjalankan monitoring intensif pada Vercel uptime/deployment/function duration/errors dan Supabase DB/Auth/Storage/Cron/Edge usage, query, backup, dan billing. | DevOps + TI | Go-live | Daily operational report. | Alert ditindaklanjuti; tren latency, timeout, koneksi, kapasitas, storage/egress, job dan backup direview setiap hari kerja. |
| HYP-02 | Menyediakan support desk dan triage tiket berdasarkan severity serta dampak pengguna. | Support Lead + QA | Go-live | Ticket register dan SLA report. | Tiap tiket memiliki owner, prioritas, status, bukti, dan komunikasi kepada pelapor. |
| HYP-03 | Memverifikasi sampel registrasi, mutasi, pemeliharaan, opname, penghapusan, dan laporan yang terjadi pada production. | Asset Owner + QA | Go-live | Production transaction audit sample. | Sampel sesuai dokumen dan bukti; tidak ada transaksi tanpa otorisasi. |
| HYP-04 | Memantau kualitas data dan menyelesaikan exception migrasi bersama PIC unit. | Migration Lead + Unit PIC | PRD-05 | Data quality follow-up report. | Exception memiliki keputusan, bukti, dan penanggung jawab; tidak ditutup hanya dengan menghapus record. |
| HYP-05 | Mengumpulkan feedback pengguna dan menjalankan perbaikan bug prioritas melalui release management. | PO + QA + Developer | HYP-02 | Feedback log, patch release notes. | Patch melewati regression dan approval rilis; perubahan scope dipisahkan dari bug fix. |
| HYP-06 | Menguji backup terjadwal dan melaksanakan restore sampling sesuai kebijakan operasional. | DBA + DevOps | PRD-03 | Backup verification report. | Backup dapat dibaca dan dipulihkan pada lingkungan uji; bukti dan durasi dicatat. |
| HYP-07 | Menyelesaikan knowledge transfer source code, deployment, database, konfigurasi, runbook, API, dan lisensi. | Tech Lead + DevOps | Fase 3–9 | Handover package dan sesi transfer. | Tim TI UNUGHA dapat melakukan build/deploy dan prosedur operasional dasar tanpa ketergantungan tunggal pada vendor/pengembang. |
| HYP-08 | Menyusun laporan stabilisasi, KPI baseline, backlog rilis berikutnya, dan rekomendasi operasional. | PM + PO | HYP-01–07 | Hypercare closure report. | PO, TI, dan sponsor menerima laporan serta backlog pasca go-live. |
| HYP-09 | Menandatangani berita acara serah terima dan menutup proyek implementasi. | PM + Sponsor + PO + TI | HYP-08 | BAST/Project closure. | Dokumen, akun, akses, asset, dan tanggung jawab layanan telah berpindah ke owner operasional. |

**Gerbang G10 — Stabilisasi dan serah terima**

- [ ] Tidak ada insiden kritis yang belum ditangani.
- [ ] Tren error, availability, dan performa berada dalam target layanan yang disepakati atau memiliki rencana korektif.
- [ ] Sampel transaksi production telah diverifikasi.
- [ ] Exception migrasi memiliki status akhir/owner yang jelas.
- [ ] Backup dan restore telah diverifikasi.
- [ ] Tim TI menerima source code, akses, dokumentasi, dan knowledge transfer.
- [ ] Backlog rilis berikutnya dan KPI baseline disetujui.
- [ ] Berita acara serah terima ditandatangani.

**Pemeriksa G10:** PO, TI/operational owner, pengelola aset, sponsor.

---

## 7. Matriks cakupan kebutuhan (FR) ke modul, tahap, dan verifikasi

Matriks berikut menjadi kontrol agar task plan tidak kehilangan kebutuhan yang ada pada desain sumber.

| ID kebutuhan | Ringkasan | Prioritas desain | Fase/task utama | Bukti verifikasi minimal |
|---|---|---|---|---|
| FR-01 | Autentikasi Supabase Auth | M | FND-08 | Cookie session SSR, PKCE/callback, refresh, logout, expired session, disabled user, redirect allowlist. |
| FR-02 | RBAC + PostgreSQL RLS/grants | M | DIS-06, FND-09 | Positive/negative SQL policy test per role/unit dan direct Data API/RPC access. |
| FR-03 | Master organisasi | M | CORE-01 | CRUD, hierarki, status, audit. |
| FR-04 | Master lokasi | M | CORE-02 | Hirarki lokasi, validasi kode, filter. |
| FR-05 | Master kategori/jenis | M | CORE-03 | Atribut wajib per kategori dan validasi backend. |
| FR-06 | Registrasi aset | M | CORE-06 | Registrasi valid/invalid, data tersimpan dan tampil benar. |
| FR-07 | Kode aset dan QR/barcode | M | DIS-05, CORE-07 | Uji uniqueness, concurrency, scan, dan kode tidak digunakan ulang. |
| FR-08 | Dokumen aset (Supabase Storage) | M | CORE-08, FND-11 | Private bucket, storage.objects RLS, signed URL expiry, file validation, checksum, dan backup objek. |
| FR-09 | Penerimaan | M | CORE-09 | Alur verifikasi, approval, aktivasi, reject/revise. |
| FR-10 | Mutasi | M | CORE-11 | Approval, update assignment aktif, histori lama utuh. |
| FR-11 | Peminjaman/pengembalian | S | OPS-01 | Due date, kondisi keluar/kembali, status, transaksi konflik. |
| FR-12 | Pemeliharaan | M | OPS-02 | Work order, biaya, assignment teknisi, status, histori. |
| FR-13 | Pengingat servis/garansi | S | OPS-03 | Penjadwalan, notifikasi, retry, tidak duplikatif. |
| FR-14 | Stock opname | M | OPS-04–06 | Sesi, scanning, hasil cocok/tidak cocok/tidak ditemukan. |
| FR-15 | Penyesuaian | M | OPS-07 | Persetujuan, alasan, before/after, audit. |
| FR-16 | Penyusutan | S | DIS-08, OPS-12 | Hitung dibanding manual dan disahkan Finance. |
| FR-17 | Penghapusan | M | OPS-08 | Approval, tanggal efektif, nonaktif, histori tetap tersedia. |
| FR-18 | Pencarian | M | CORE-12 | Semua filter, kombinasi, pagination, RBAC, dan hasil kosong. |
| FR-19 | Dashboard | M | CORE-14, OPS-15 | Rekonsiliasi angka dengan query laporan. |
| FR-20 | Laporan | M | OPS-09 | Cocokkan isi dan total untuk semua jenis laporan MVP. |
| FR-21 | Ekspor | M | OPS-10 | Format file, isi, filter, permission, audit ekspor. |
| FR-22 | Notifikasi | S | OPS-11 | Approval, jatuh tempo, pemeliharaan, retry dan log. |
| FR-23 | Audit trail | M | FND-10, OPS-15 | Aktor, waktu, aksi, objek, before/after, perlindungan log. |
| FR-24 | Impor data | M | MIG-01–08 | Import report, error handling, rekonsiliasi, re-run. |
| FR-25 | API integrasi | L | DIS-10, OPS-14 | Contract test, auth, rate limit, audit, owner sign-off. |
| FR-26 | Akses mobile | S | OPS-05, OPS-13 | Uji ponsel/tablet, kamera, layout, fallback. |

## 8. Standar verifikasi progres dan pelaporan

### 8.1 Status task yang digunakan

| Status | Arti | Syarat perpindahan |
|---|---|---|
| `NOT STARTED` | Belum dikerjakan. | Memiliki PIC dan rencana mulai. |
| `IN PROGRESS` | Sedang dikerjakan. | PIC memperbarui progres dan blocker. |
| `IN REVIEW` | Pekerjaan siap diperiksa. | Output dan bukti telah dilampirkan; reviewer ditunjuk. |
| `BLOCKED` | Terhambat dependensi/keputusan/akses. | Blocker, dampak, owner penyelesaian, dan tanggal target dicatat. |
| `DONE` | Selesai dan diterima. | Acceptance criteria lulus, bukti tersedia, reviewer menyetujui. |
| `DEFERRED` | Ditunda ke rilis berikutnya. | Ada alasan, persetujuan PO/sponsor, prioritas baru, dan target backlog. |

Task tidak boleh diubah menjadi `DONE` berdasarkan persentase pekerjaan. Status `DONE` mensyaratkan hasil yang dapat diperiksa.

### 8.2 Bukti minimum setiap task

Setiap task pada project tracker wajib berisi:

1. ID task, nama task, PIC, reviewer, tanggal target, status, dan estimasi.
2. Dependensi, risiko, serta keputusan yang dibutuhkan.
3. Output/deliverable yang dihasilkan.
4. Link bukti: dokumen, commit/PR, build, test report, screenshot, rekaman demo, import report, notulen, atau berita acara.
5. Kriteria penerimaan dan hasil pemeriksaan (pass/fail/waiver).
6. Tanggal verifikasi, nama pemeriksa, komentar, dan tindak lanjut.

**Aturan:** bukti tidak boleh hanya berupa pernyataan “sudah dites”. Cantumkan test case, data uji, hasil aktual, hasil yang diharapkan, serta status lulus/gagal.

### 8.3 Siklus pemeriksaan progres

- **Harian:** PIC memperbarui status, blocker, dan pekerjaan berikutnya. PM menindaklanjuti blocker lintas tim.
- **Mingguan:** PM memeriksa deliverable yang jatuh tempo, dependensi, risiko, perubahan scope, dan status gate.
- **Akhir sprint/iterasi:** developer mendemonstrasikan fitur pada environment testing; QA dan PO memeriksa acceptance criteria.
- **Akhir fase:** dilakukan phase gate review. Fase berikutnya tidak dinyatakan resmi dimulai sebelum keputusan gate dicatat.
- **Sebelum production:** semua verifikasi kritis harus berbasis bukti dan persetujuan pihak berwenang.

### 8.4 Aturan review dan pemisahan tugas

- Pembuat perubahan tidak menjadi satu-satunya pemeriksa perubahan tersebut.
- Pull request harus direview oleh minimal satu reviewer teknis yang tidak menulis perubahan itu; perubahan keamanan, RBAC, transaksi, dan skema database memerlukan reviewer yang relevan.
- Perubahan master data atau transaksi sensitif di production harus dilakukan oleh role berwenang dan tercatat.
- UAT ditandatangani pengguna/pemilik proses, bukan hanya tim developer.
- Data finansial/penyusutan diverifikasi Finance; kontrol dan audit dapat ditelaah auditor sesuai mandat.

### 8.5 Definisi defect/severity

| Severity | Kriteria contoh | Perlakuan |
|---|---|---|
| **S1 — Critical** | Layanan production tidak dapat digunakan secara luas; kehilangan/korupsi data; kebocoran data; akses tidak sah lintas unit; kode aset duplikat yang merusak integritas. | Hentikan rilis/go-live atau rollback; eskalasi segera; tidak boleh terbuka saat GO. |
| **S2 — High** | Proses MVP utama gagal; approval/role salah; transaksi tidak konsisten; laporan penting salah material; tidak ada workaround yang aman. | Harus diperbaiki dan diuji ulang sebelum gate UAT/production. |
| **S3 — Medium** | Fungsi nonkritis bermasalah tetapi tersedia workaround aman; tampilan/hasil minor tidak sesuai. | Diperbaiki sesuai prioritas; hanya boleh ditunda dengan persetujuan tertulis, owner, workaround, dan target. |
| **S4 — Low** | Kosmetik, teks, atau penyempurnaan yang tidak mengganggu proses maupun keamanan. | Masuk backlog dan diprioritaskan PO. |

### 8.6 Definition of Done untuk pengembangan

Fitur atau user story dinyatakan selesai jika:

- [ ] Acceptance criteria telah dipenuhi dan didemonstrasikan.
- [ ] Validasi sisi server tersedia untuk semua aturan penting; validasi frontend hanya membantu pengalaman pengguna.
- [ ] Unit test dan integration test yang relevan lulus.
- [ ] Hak akses positif dan negatif diuji.
- [ ] Audit trail dan histori tersedia untuk tindakan yang diwajibkan.
- [ ] Error handling, logging, dan pesan pengguna dapat ditindaklanjuti.
- [ ] Tidak ada defect S1/S2 terkait fitur.
- [ ] Code review dan CI lulus.
- [ ] Dokumentasi pengguna/teknis/API diperbarui.
- [ ] QA dan PO/pemilik proses menerima hasil.

## 9. Verifikasi nonfungsional dan kesiapan produksi

| Area | Verifikasi yang harus dilakukan | Kriteria/keputusan |
|---|---|---|
| Kinerja | Uji pencarian, daftar aset, detail, dashboard, scan, laporan, ekspor dengan beban yang disetujui. | Gunakan target NFR final; target desain awal: 95% halaman umum selesai <= 3 detik. Definisikan concurrency dan dataset uji sebelum menjalankan test. |
| Ketersediaan | Monitoring uptime dan simulasi gangguan komponen. | Target awal desain 99,5% per bulan; finalisasi cara hitung, pengecualian, dan pemilik layanan. |
| Keamanan | Auth, session, RBAC, direct API access, upload file, input, dependency, konfigurasi, TLS, log. | Tidak ada temuan kritis/tinggi yang terbuka tanpa risk acceptance sah. |
| Integritas data | Unique asset code, foreign key, assignment aktif, transaksi terbuka, concurrency, audit history. | Tidak ada duplikasi kode; data transaksi dan histori konsisten. |
| Backup/DR | Backup database dan lampiran, restore, pemeriksaan checksum/consistency, DR runbook. | Target awal RPO 24 jam dan RTO 8 jam; ukur hasil restore nyata dan sahkan oleh TI. |
| Kompatibilitas | Browser sasaran, desktop, tablet, ponsel, camera scan. | Daftar browser/perangkat yang diuji disimpan. |
| Usability/aksesibilitas | Form, label, error message, keyboard, kontras, tabel, navigasi. | Tidak ada blocker penggunaan untuk alur kerja kritis. |
| Auditabilitas | Perubahan aset, approval, ekspor, role admin, login, dan event penting. | Sampel dapat ditelusuri aktor-waktu-aksi-before/after-referensi transaksi. |
| Maintainability | Build/deploy, migration schema, dokumentasi API, dependency/license list. | Tim TI dapat membangun dan deploy sesuai runbook. |

## 10. Rencana migrasi dan rekonsiliasi data secara khusus

Migrasi bukan sekadar mengimpor spreadsheet. Ikuti kontrol berikut:

1. **Snapshot sumber:** simpan salinan sumber asli; catat pemilik, tanggal, format, jumlah baris, dan checksum bila memungkinkan.
2. **Profiling:** hitung data kosong, duplikat, nilai tidak wajar, kategori tidak dikenal, lokasi tidak valid, nomor seri duplikat, dan konflik antar sumber.
3. **Mapping:** setiap kolom lama dipetakan ke kolom baru atau dinyatakan tidak dipakai dengan alasan. Jangan menghilangkan kolom tanpa persetujuan pemilik data.
4. **Cleansing:** koreksi hanya berdasarkan sumber bukti atau keputusan PIC; data yang tidak diketahui diberi status perlu verifikasi.
5. **Legacy code:** simpan kode aset lama pada kolom referensi agar label dan dokumen lama tetap dapat dilacak.
6. **Staging import:** jalankan validasi format, foreign key, uniqueness, status, tanggal, nilai, dan referensi master sebelum data masuk register aktif.
7. **Trial import:** lakukan pada testing; hasil harus memisahkan jumlah berhasil, ditolak, duplikat, dan dikarantina.
8. **Rekonsiliasi:** cocokkan jumlah record per sumber/unit/kategori; lakukan pemeriksaan fisik berbasis sampel yang ditentukan pengelola aset.
9. **Final import:** lakukan freeze sumber sesuai jadwal, backup, import final, validasi ulang, dan berita acara.
10. **Post-migration:** cek dashboard/laporan; pantau exception; seluruh koreksi pascamigrasi harus menjadi transaksi dengan alasan dan audit trail.

**Kriteria penerimaan migrasi:** tidak ada baris sumber yang hilang tanpa status/penjelasan; tidak ada kode aset aktif yang duplikat; semua record yang gagal memiliki alasan dan PIC; jumlah hasil impor dapat direkonsiliasi; sampel fisik/dokumen diverifikasi oleh unit pemilik.

## 11. Strategi rilis dan rollback

### 11.1 Strategi rilis

1. Deploy release candidate ke staging/UAT.
2. Jalankan regression, security, performance, dan recovery test yang berlaku.
3. Bekukan perubahan fitur dan buat release tag.
4. Ambil backup production sebelum cutover.
5. Jalankan migrasi final dan validasi data.
6. Deploy artifact yang sama dengan yang diuji.
7. Jalankan smoke test production.
8. Lakukan keputusan GO/NO-GO oleh pemilik otoritas.
9. Aktifkan pengguna bertahap sesuai rencana pilot/rollout.
10. Jalankan hypercare dan monitoring intensif.

### 11.2 Rollback trigger

Rollback atau penghentian cutover harus dipertimbangkan ketika terjadi:

- Korupsi, kehilangan, atau ketidaksesuaian data material.
- Kode aset duplikat atau histori assignment/transaksi rusak.
- Pengguna dapat mengakses unit/lokasi di luar kewenangan.
- Workflow penerimaan/mutasi/opname/penghapusan tidak dapat berjalan dan tidak tersedia prosedur aman.
- Kegagalan smoke test kritis atau error aplikasi yang berdampak luas.
- Backup atau pemulihan tidak dapat diverifikasi.
- Insiden keamanan yang belum terkendali.

Rollback harus mengikuti runbook yang telah diuji. Jangan mengembalikan database ke backup lama tanpa menganalisis transaksi yang terjadi setelah backup; keputusan pemulihan harus mempertimbangkan kehilangan transaksi dan prosedur pencatatan ulang.

## 12. Operasional setelah production

Setelah hypercare berakhir, kegiatan berlanjut sebagai operasi rutin.

| Frekuensi | Aktivitas | PIC | Bukti |
|---|---|---|---|
| Harian | Cek status aplikasi, database, disk, log error, antrean job, dan backup. | Admin TI/DevOps | Daily operations log. |
| Harian | Memproses antrean transaksi dan persetujuan yang menunggu. | Pengelola aset/approver | Transaction queue report. |
| Mingguan | Meninjau tiket insiden, error berulang, aset tanpa lokasi/penanggung jawab, dan transaksi tertunda. | TI + Asset Owner | Weekly service review. |
| Bulanan | Meninjau kualitas data, role aktif, akun nonaktif, kapasitas, KPI, biaya pemeliharaan, dan tren aset. | PO + Asset Owner + TI + Finance | Monthly asset/system report. |
| Bulanan/berkala | Patch keamanan dan pembaruan dependency sesuai change management. | TI/DevOps | Change record dan test evidence. |
| Triwulanan atau sesuai kebijakan | Uji restore backup dan review DR/BCP. | DBA + DevOps | Restore test report. |
| Berkala | Review akses privileged, audit trail, integrasi, dan retensi dokumen. | Security + Auditor + TI | Access review/audit report. |
| Tahunan/berkala | Evaluasi aturan aset, kategori, masa manfaat, dan rencana stock opname. | Asset Owner + Finance | Kebijakan/review berita acara. |

## 13. Risiko proyek dan mitigasi

| Risiko | Dampak | Mitigasi/pengendalian | Owner |
|---|---|---|---|
| Keputusan kebijakan lambat | Desain berubah, pengembangan tertunda. | Decision log dengan owner dan due date; eskalasi ke steering committee. | PM/Sponsor |
| Data lama tidak lengkap/duplikat | Laporan tidak akurat dan migrasi membengkak. | Profiling, staging, exception register, legacy code, rekonsiliasi per unit. | Migration Lead/Asset Owner |
| Proses tiap unit berbeda | Workflow terlalu kompleks atau tidak diterima. | Standardisasi proses minimum dan konfigurasi terkendali. | PO/Asset Owner |
| Role dan approver tidak jelas | Risiko penyalahgunaan atau transaksi tertahan. | RBAC/approval matrix disahkan; uji negatif; review berkala. | PO/Sponsor |
| Aturan finansial belum disepakati | Nilai buku/penyusutan keliru. | Nonaktifkan modul finansial lanjutan sampai Finance menyetujui aturan. | Finance |
| Infrastruktur tidak memadai | Layanan lambat/tidak tersedia. | Survei kapasitas, uji beban, monitoring, backup dan restore. | TI/DevOps |
| Ruang lingkup bertambah | Jadwal dan biaya meningkat. | MVP, change control, prioritas backlog dan persetujuan sponsor. | PM/PO |
| Integrasi sistem eksternal tidak tersedia | Integrasi gagal atau proyek tertahan. | Sepakati kontrak dan owner; gunakan prosedur manual terkendali sementara. | TI/PO |
| Pengguna tidak mengadopsi sistem | Data tidak diperbarui, sistem tidak menjadi sumber utama. | Key user, pelatihan praktik, SOP, pilot, support dan KPI adopsi. | Asset Owner/PO |
| Ketergantungan vendor/pengembang | Sulit memelihara sistem. | Source code, dokumentasi, standar terbuka, knowledge transfer, akses repo universitas. | Sponsor/TI |
| Kerentanan keamanan | Kebocoran, perubahan data, gangguan operasi. | Least privilege, MFA privileged, secure coding, patch, security testing, audit. | Security/TI |
| Label QR rusak/tidak terbaca | Proses opname terhambat. | Material label sesuai aset, cetak ulang terkendali, pencarian manual fallback. | Asset Owner |

## 14. Keputusan yang masih harus dibuat sebelum baseline proyek

Daftar ini bukan pengganti proses discovery; ini adalah daftar keputusan yang tidak boleh diasumsikan oleh tim pengembang.

| ID | Keputusan | Pemilik keputusan yang disarankan | Dampak jika belum diputuskan |
|---|---|---|---|
| DEC-01 | Klasifikasi aset, inventaris, barang habis pakai, aset individual/kelompok. | Pimpinan + Asset Owner + Finance | Model data dan form belum final. |
| DEC-02 | Struktur organisasi, unit, lokasi, gedung, lantai, ruang. | Pimpinan/Administrasi + Asset Owner | Master dan migrasi tidak dapat divalidasi. |
| DEC-03 | Format kode aset, QR/barcode, label, printer/scanner. | Asset Owner + TI | Registrasi dan opname tidak dapat dibakukan. |
| DEC-04 | Pemilik register dan penanggung jawab master data. | Pimpinan | Tidak ada owner kualitas data. |
| DEC-05 | RBAC, approval matrix, limit transaksi, delegasi. | Sponsor + PO + Asset Owner | Risiko akses dan transaksi tanpa otorisasi. |
| DEC-06 | Ambang kapitalisasi, penyusutan, masa manfaat, nilai residu, cut-off. | Finance | Modul finansial harus ditunda. |
| DEC-07 | Sumber data, owner, volume, kualitas, legacy code. | Unit pemilik data + Migration Lead | Estimasi dan jadwal migrasi tidak dapat dipastikan. |
| DEC-08 | Vercel team/project ownership, Supabase organization/project ownership, region, plan/tier, custom domain, billing owner, support, backup/PITR, Storage backup, dan monitoring. | TI + Sponsor | Resource production dan biaya operasional belum dapat disetujui. |
| DEC-09 | Kebutuhan SSO, keuangan, pengadaan, email, API. | TI + pemilik sistem | Integrasi belum dapat dibangun. |
| DEC-10 | Retensi dokumen/log dan perlindungan data personal. | Unit hukum/arsip/TI | Kebijakan penyimpanan dan akses belum final. |
| DEC-11 | Jumlah user concurrency, target SLA, RPO/RTO, jam layanan. | TI + Sponsor | Performance/recovery acceptance belum dapat dibaseline. |
| DEC-12 | Unit pilot, jadwal, anggaran, tim, pengadaan perangkat label. | Sponsor + PO + Asset Owner | Pilot/go-live belum dapat dijadwalkan. |
| DEC-13 | Apakah alur permintaan kebutuhan/pengadaan termasuk MVP. | Sponsor + PO + pengadaan/keuangan | Potensi gap antara proses desain dan fitur implementasi. |

## 15. Template laporan progres mingguan

Salin template ini ke project tracker atau laporan mingguan.

```text
PROYEK: SIM ASET UNUGHA CILACAP
PERIODE: [tanggal awal - tanggal akhir]
PM: [nama]
STATUS KESELURUHAN: [GREEN / AMBER / RED]

1. RINGKASAN
- Progres minggu ini:
- Target minggu depan:
- Keputusan yang dibutuhkan:

2. STATUS TASK
ID | Task | PIC | Target | Status | Bukti | Reviewer | Catatan
[isi per task]

3. DELIVERABLE YANG SELESAI
- [nama deliverable] — [link bukti] — [pemeriksa] — [tanggal]

4. TEST / VERIFIKASI
- Test case dijalankan:
- Pass:
- Fail:
- Blocked:
- Defect S1/S2/S3/S4:
- Link test report:

5. BLOCKER DAN RISIKO
ID | Deskripsi | Dampak | Owner | Target penyelesaian | Eskalasi

6. KEPUTUSAN / PERUBAHAN SCOPE
ID | Keputusan/perubahan | Pengusul | Approver | Dampak jadwal/biaya | Status

7. PERSIAPAN PHASE GATE
- Kriteria yang sudah lulus:
- Kriteria yang belum lulus:
- Bukti yang masih kurang:
- Rekomendasi: PASS / CONDITIONAL PASS / FAIL

DIVERIFIKASI OLEH:
PM: [nama/tanggal]
PO: [nama/tanggal]
Reviewer terkait: [nama/tanggal]
```

## 16. Template verifikasi satu task

```text
TASK ID       :
NAMA TASK     :
PIC           :
REVIEWER      :
TARGET        :
STATUS        :

TUJUAN TASK:
[hasil yang hendak dicapai]

ACCEPTANCE CRITERIA:
1.
2.
3.

BUKTI:
- Dokumen/PR/commit/build:
- Test case dan data uji:
- Hasil aktual:
- Screenshot/log/rekaman demo:

HASIL REVIEW:
[ ] PASS
[ ] FAIL
[ ] CONDITIONAL PASS

DEFECT / CATATAN:
[daftar temuan dan severity]

TINDAK LANJUT:
PIC:
Target:

DISETUJUI OLEH:
Reviewer:
Tanggal:
```

## 17. Struktur folder bukti proyek yang disarankan

```text
SIMASET-UNUGHA/
├── 00-Governance/
│   ├── Project-Charter/
│   ├── RACI/
│   ├── Minutes-Decisions/
│   ├── Risk-Issue-Change-Log/
│   └── Weekly-Reports/
├── 01-Discovery-SRS/
│   ├── Interview-Notes/
│   ├── Process-ASIS-TOBE/
│   ├── SRS-RTM/
│   ├── Business-Rules/
│   └── Approval-Matrix/
├── 02-Design/
│   ├── Architecture-ADR/
│   ├── ERD-Data-Dictionary/
│   ├── API-Spec/
│   ├── UI-UX/
│   ├── Security-Design/
│   └── Migration-Design/
├── 03-Development/
│   ├── Sprint-Demos/
│   ├── Pull-Request-Reviews/
│   ├── Build-Artifacts/
│   └── Release-Notes/
├── 04-Testing/
│   ├── Test-Plan/
│   ├── Unit-Integration/
│   ├── SIT-E2E/
│   ├── Security-Performance/
│   ├── Recovery-Test/
│   ├── UAT/
│   └── Defect-Log/
├── 05-Migration/
│   ├── Source-Snapshots/
│   ├── Profiling-Mapping/
│   ├── Cleansing-Exceptions/
│   ├── Trial-Import/
│   ├── Reconciliation/
│   └── Final-Cutover/
├── 06-Deployment-Operations/
│   ├── Environment-Config-Records/
│   ├── Runbooks/
│   ├── Backup-Restore-DR/
│   ├── Monitoring/
│   ├── Incident-Records/
│   └── Handover/
├── 07-Training-SOP/
├── 08-GoLive-Hypercare/
└── 09-Project-Closure/
```

Pastikan direktori bukti tidak menyimpan password, API key, token, atau data pribadi yang tidak diperlukan. Data produksi hanya boleh disimpan pada lokasi dengan akses dan retensi yang telah disetujui.

## 18. Rekomendasi langkah pertama setelah task plan disetujui

1. Tetapkan sponsor, PO/pemilik proses, PM, pengelola aset, Finance, TI, QA, Migration Lead, dan PIC unit.
2. Adakan workshop discovery untuk menyelesaikan DEC-01 sampai DEC-13 dan mengesahkan scope MVP.
3. Buat project tracker dengan seluruh ID GOV, DIS, DES, FND, CORE, OPS, MIG, TST, UAT, PRD, dan HYP.
4. Tetapkan tanggal kalender dari baseline 12 minggu + 2 minggu hypercare setelah kapasitas tim dan ketersediaan stakeholder dikonfirmasi.
5. Mulai implementasi hanya setelah Gerbang G1 dan G2 dilalui; lanjutkan tiap fase berdasarkan bukti dan persetujuan gate.

---

**Akhir dokumen**  
**SIMASET-UNUGHA-PLAN-001 | Versi 1.0 | 27 November 2026**


## 19. Baseline implementasi teknis Vercel + Supabase

Bagian ini menjadi **workstream teknis wajib** dan melengkapi task fase 0–10. Bila ada perbedaan, stack baseline berikut menjadi acuan teknis kecuali terdapat ADR pengganti yang disetujui TI dan PO.

### 19.1 Stack target dan pembagian tanggung jawab

| Lapisan | Teknologi baseline | Tanggung jawab | Batas/guardrail |
|---|---|---|---|
| Web app | Next.js App Router + TypeScript | UI, server rendering, route handlers, server actions, validasi dan workflow aplikasi | Tidak menyimpan file permanen pada filesystem instance; server-side validation wajib. |
| Hosting/deployment | Vercel | Build, Preview deployment, Production deployment, domain, function runtime, environment variables, logs | Region sedekat mungkin dengan region Supabase; cek limit/durasi/payload sesuai plan aktif. |
| Database | Supabase Managed PostgreSQL | Master aset, histori, transaksi, workflow, role, audit dan reporting | Semua perubahan schema melalui CLI migrations; constraint dan transaksi atomik untuk aturan inti. |
| Auth | Supabase Auth | Login, identity, session, password reset, OAuth/SSO jika disahkan | Next.js SSR memakai cookie session; role otorisasi bisnis harus diverifikasi server dan RLS. |
| Data access | supabase-js + Supabase Data API; PostgreSQL RPC jika dibutuhkan | Query berbasis user session, validasi policy, atomic domain operation | Semua schema exposed wajib RLS + grants; service_role hanya server-side. |
| File | Supabase Storage | Foto aset, invoice, BAST, garansi, bukti opname dan pemeliharaan | Private buckets, `storage.objects` policies, signed URL sementara, backup file terpisah. |
| Schema lifecycle | Supabase CLI | Local stack, migrations, seed, DB tests, types generation, deploy migration | CI test; production migration perlu approval/backup/change window. |
| Background/cron (opsional) | Supabase Cron + Edge Functions | Notifikasi berkala, webhook, integrasi, batch job kecil | Idempotent, batch, retry, observability; cek runtime/kuota sebelum digunakan. |

### 19.2 Workstream task tambahan dan bukti verifikasi

| ID | Task | PIC utama | Dependensi | Output/bukti | Verifikasi selesai |
|---|---|---|---|---|---|
| VSP-01 | Membuat Vercel Team/Project dengan kepemilikan institusional UNUGHA dan repository resmi. | TI + DevOps | GOV-03 | Organization/project ownership record. | Minimal dua admin institusional; akses vendor/developer berbasis least privilege; prosedur recovery akses tersedia. |
| VSP-02 | Membuat Supabase organization dan project terpisah untuk development/non-production dan production. | TI + DBA | DES-01 | Project reference inventory dan owner list. | Project tidak memakai akun pribadi; project ref dan owner dicatat; database production tidak dipakai untuk development/Preview. |
| VSP-03 | Memilih region Vercel Function dan Supabase berdasarkan lokasi pengguna, latency, data governance dan biaya. | Solution Architect + TI | DIS-11, DES-01 | Region decision record. | Uji latency awal dan pertimbangan pemrosesan/penyimpanan data disetujui TI; alasan dan keterbatasan tercatat. |
| VSP-04 | Membuat Next.js App Router + TypeScript baseline, lockfile, lint, typecheck, build dan struktur modul. | Tech Lead | FND-01 | Repo bootstrap PR. | Fresh clone dapat install, lint, typecheck dan build; tidak ada secret/data production dalam repo. |
| VSP-05 | Menginisialisasi Supabase CLI local stack dan struktur folder `supabase/`. | DBA + Backend | FND-05 | CLI config, migrations, seed, tests, functions structure. | `supabase start`, reset local dan seed selesai dari README tanpa langkah tersembunyi. |
| VSP-06 | Menyiapkan mapping Vercel Local/Preview/Production ke Supabase environment yang tepat. | DevOps + TI | VSP-01, VSP-02 | Environment mapping sheet. | Uji runtime menampilkan project ref yang sesuai; Preview tidak dapat mengakses production. |
| VSP-07 | Menyiapkan environment variables, redirect URLs, CORS/origin, domain dan protected Preview. | DevOps + Security | VSP-06 | Env var inventory (tanpa nilai secret), redirect configuration evidence. | Tidak ada secret di client bundle; variable scoped benar; Auth callback dan logout redirect lulus per environment. |
| VSP-08 | Membuat migration awal untuk schema, constraints, indexes, grants, enums, functions dan triggers. | DBA | DES-02, VSP-05 | SQL migrations. | Rebuild bersih berhasil; migration dapat diterapkan berurutan; schema drift terdeteksi; destructive operation direview. |
| VSP-09 | Menetapkan role model/profile mapping dari `auth.users` ke tabel role dan scope unit/lokasi. | Backend + DBA + PO | DIS-06, VSP-08 | ERD role mapping dan seed role. | Role tidak dapat diubah oleh pengguna; akun nonaktif dan multi-role diuji; approver terpisah dari pengusul. |
| VSP-10 | Mengaktifkan RLS dan least-privilege grants untuk setiap tabel exposed. | DBA + Security | VSP-08, VSP-09 | RLS/grants matrix dan SQL policies. | Setiap tabel exposed memiliki policy per operasi; tidak ada tabel sensitif yang terbuka tanpa maksud; audit bukti semua tabel. |
| VSP-11 | Menulis SQL policy tests untuk allow/deny anon, authenticated, setiap role, unit dan transaksi. | QA + DBA + Security | VSP-10 | Supabase DB tests dan hasil CI. | `supabase test db` lulus; skenario akses langsung/IDOR lintas unit ditolak; hasil dapat direproduksi lokal dan CI. |
| VSP-12 | Mengimplementasikan helper Auth SSR Next.js menggunakan `@supabase/ssr` dan client server/browser terpisah. | Frontend + Backend | VSP-04, VSP-07 | Auth utilities, middleware/proxy atau route guard sesuai versi framework. | PKCE/callback, refresh cookie, logout, session expiry, server verification, redirect whitelist diuji; versi package dipin. |
| VSP-13 | Mengimplementasikan server-side data access pattern, validation schemas, action/route handlers dan error handling. | Backend Lead | VSP-04, VSP-12 | Domain service and API route baseline. | Tidak ada aturan bisnis sensitif hanya di client; semua mutation re-check user/role/status dan mengembalikan error konsisten. |
| VSP-14 | Membangun private Storage buckets dan `storage.objects` policies per role/unit/record. | Backend + Security | VSP-10 | Storage bucket configuration and policies. | Upload/list/download/update/delete diuji; unauthorized dan cross-unit file access ditolak; bucket non-public. |
| VSP-15 | Mengimplementasikan direct upload/signed URL, metadata attachment, checksum, file constraints dan orphan cleanup. | Backend + Frontend | VSP-14 | File workflow. | File besar tidak lewat body Vercel Function; signed URL memiliki expiry; metadata/object path konsisten; retry tidak menggandakan data. |
| VSP-16 | Menambahkan generated TypeScript database types dan schema contract check pada CI. | Backend + DBA | VSP-08 | Generated types dan CI script. | Types cocok dengan schema migration; perubahan schema yang tidak menghasilkan types/check fail memblok PR. |
| VSP-17 | Menambahkan CI quality gates: lint, typecheck, unit, DB/RLS tests, dependency/security scan, build dan Preview deploy. | DevOps + QA | VSP-04, VSP-11, VSP-16 | CI pipeline and PR checks. | PR gagal bila critical check gagal; hasil job tersimpan; production deployment hanya dari branch/tag terlindungi. |
| VSP-18 | Menetapkan proses migration deployment ke Preview/UAT dan Production dengan approval. | DBA + DevOps | VSP-08, VSP-17 | Migration pipeline/runbook. | Preview migration otomatis/terkontrol; production migration manual approval, backup, lock/change window dan release compatibility. |
| VSP-19 | Mengonfigurasi Supabase database backup/PITR/logical export sesuai tier, serta Storage object backup terpisah. | DBA + TI | DES-07, VSP-02 | Backup policy and evidence. | Plan mendukung target yang disahkan; ada bukti database backup dan bukti salinan objek Storage yang terpisah; retensi jelas. |
| VSP-20 | Menjalankan restore drill database + Storage ke project non-production dan rekonsiliasi lampiran. | DBA + QA + Security | VSP-19 | Restore rehearsal report. | Jumlah object/checksum/metadata cocok; role yang sah dapat membaca file; RPO/RTO aktual terukur dan disetujui. |
| VSP-21 | Menyiapkan monitoring dan alert untuk Vercel deployments/functions serta Supabase DB/Auth/Storage/Cron/Edge. | DevOps + TI | VSP-01, VSP-02 | Dashboard, alert matrix dan log policy. | Simulasi timeout/error/DB capacity/storage/job failure menghasilkan alert; secret dan data sensitif tidak muncul dalam log. |
| VSP-22 | Menentukan jadwal job/notifikasi menggunakan Supabase Cron/Edge Functions bila diperlukan. | Backend + DBA + DevOps | DIS-10, VSP-17 | Job spec, SQL schedule, Edge Function code jika diperlukan. | Job idempotent, batch, retry, lock/overlap control, audit run, dan failure alert; batas layanan telah diperiksa. |
| VSP-23 | Mengonfigurasi region, cache headers dan Next.js dynamic rendering untuk halaman berisi data aset privat. | Frontend + Backend + Security | VSP-03, VSP-12 | Caching/security config. | Data personal/aset privat tidak tersaji dari shared cache; role isolation lulus; latency diuji dari region target. |
| VSP-24 | Melakukan review biaya/kuota Vercel dan Supabase sebelum kontrak plan dan sebelum go-live. | PM + TI + Finance | DIS-11, VSP-03, VSP-19 | Capacity and cost estimate. | Proyeksi function invocations, build, DB size, storage, egress, backup/PITR, logs dan support disetujui budget owner. |
| VSP-25 | Menyiapkan prosedur rotasi secret, pemulihan akses owner, pergantian developer, dan offboarding. | Security + TI | VSP-01, VSP-02, VSP-07 | Secret rotation/access continuity runbook. | Secret dapat dirotasi tanpa downtime yang tidak direncanakan; akun vendor dapat dicabut; dua admin institusional mampu mengambil alih. |
| VSP-26 | Menyusun runbook rollback aplikasi dan strategi schema correction/forward-fix yang kompatibel. | Tech Lead + DBA + DevOps | VSP-18, VSP-20 | Release rollback and DB recovery runbook. | Simulasi deploy versi sebelumnya dan pemulihan database dilakukan di non-production; tidak ada rollback schema yang merusak transaksi baru. |

**Pemeriksa workstream VSP:** Tech Lead, TI/DevOps, DBA, Security, QA Lead, PO; Finance menilai aspek biaya/plan. Workstream dianggap lulus hanya jika bukti teknis disimpan dan review silang dilakukan.

### 19.3 Kriteria khusus Go-Live Vercel + Supabase

- [ ] Vercel Project, Supabase organization dan project production berada di bawah kepemilikan institusi UNUGHA.
- [ ] Preview/UAT tidak terhubung ke database, Auth users, bucket, secrets atau data production.
- [ ] Production domain, TLS, Auth redirect/callback, publishable key, secrets dan service role telah diverifikasi.
- [ ] Tidak ada secret/service_role key di browser bundle, Git, issue tracker, screenshot, log atau dokumen bukti.
- [ ] Setiap tabel exposed memiliki RLS dan grants yang sesuai; seluruh SQL policy tests lulus.
- [ ] Supabase Storage menggunakan private bucket dan policies; file lintas unit tidak dapat diakses.
- [ ] Schema production sama dengan migration repository dan migration release telah disetujui.
- [ ] Backup database dan backup objek Storage telah dibuktikan terpisah; restore end-to-end ke project non-production telah berhasil.
- [ ] Vercel function region dan Supabase region telah dipilih berdasarkan latency dan biaya yang disetujui.
- [ ] Vercel/Supabase usage, quota, billing alert, support plan dan owner biaya sudah disepakati.
- [ ] Monitoring deployment/function, Postgres, Auth, Storage dan scheduled job siap; jalur eskalasi diuji.
- [ ] Prosedur rotasi secret, penggantian developer, pemulihan akun owner dan pencabutan akses vendor siap.

### 19.4 Risiko khusus stack dan mitigasinya

| Risiko | Dampak | Kontrol wajib | Owner |
|---|---|---|---|
| Preview memakai Supabase Production | Data uji mencemari register resmi atau terekspos. | Project mapping terpisah, preview access protection, automated env check di CI. | DevOps/Security |
| RLS tidak aktif atau grants terlalu luas | Akses lintas unit/akses publik tanpa otorisasi. | SQL audit setiap tabel exposed, RLS/grants tests, negative direct API test. | DBA/Security |
| Service-role key bocor ke browser | Bypass RLS dan akses penuh data. | Server-only secret, lint/secret scan, bundle scan, rotation procedure. | Security |
| Backup Postgres dianggap mencakup Storage | Dokumen aset hilang saat restore. | Object backup terpisah, checksum inventory, end-to-end restore drill. | DBA/TI |
| Migrasi schema dilakukan manual | Environment drift dan deploy tidak repeatable. | Supabase CLI migration only, PR review, drift check. | DBA |
| Vercel Function timeout/payload limit | Import/export/upload besar gagal. | Direct Storage upload, chunk/batch jobs, asynchronous job state, monitor timeout. | Backend/DevOps |
| DB connection exhaustion dari serverless | Request gagal/latency tinggi. | Supabase Data API/supabase-js; bila driver langsung gunakan pooler transaction mode, pool kecil, SSL dan driver config. | Backend/DBA |
| Biaya/kuota plan tidak sesuai pola kampus | Gangguan/biaya tak terduga. | Cost model, usage alerts, capacity test, budget owner dan plan review. | PM/TI/Finance |
| Vendor account milik developer | Risiko kehilangan akses dan penguasaan aset digital. | Organization ownership institusi, dua admin, offboarding, secret rotation. | TI/Sponsor |

### 19.5 Referensi teknis resmi

1. Vercel Environments: https://vercel.com/docs/deployments/environments
2. Vercel Environment Variables: https://vercel.com/docs/environment-variables
3. Vercel Functions Limits: https://vercel.com/docs/functions/limitations
4. Supabase Server-Side Auth / SSR: https://supabase.com/docs/guides/auth/server-side
5. Supabase Creating a Client for SSR (Next.js): https://supabase.com/docs/guides/auth/server-side/creating-a-client?framework=nextjs&queryGroups=framework&router=app
6. Supabase Row Level Security: https://supabase.com/docs/guides/database/postgres/row-level-security
7. Supabase Storage Access Control: https://supabase.com/docs/guides/storage/security/access-control
8. Supabase Database Backups: https://supabase.com/docs/guides/platform/backups
9. Supabase Database Connections / Pooling: https://supabase.com/docs/guides/database/connecting-to-postgres
10. Supabase Local Development & CLI: https://supabase.com/docs/guides/local-development
11. Supabase Cron: https://supabase.com/docs/guides/cron
12. Supabase Edge Functions and Limits: https://supabase.com/docs/guides/functions and https://supabase.com/docs/guides/functions/limits

**Catatan:** batas platform, kuota, harga, tier, status beta, nama API/package dan konfigurasi deployment dapat berubah. Pada saat kickoff teknis dan sebelum production, Tech Lead wajib memeriksa kembali dokumentasi resmi serta plan aktual yang dimiliki UNUGHA. Link ini adalah referensi implementasi, bukan jaminan fitur atau harga tertentu.
