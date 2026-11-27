# SIM Aset — UNUGHA Cilacap

Sistem Informasi Manajemen Aset (SIM Aset) untuk **Universitas Nahdlatul Ulama Al Ghazali (UNUGHA) Cilacap**.

## Stack Teknis Baseline

- **Framework:** Next.js 16 (App Router + TypeScript) pada **Vercel** (Node.js runtime / Fluid Compute, region `sin1`)
- **Database & ORM:** PostgreSQL 16 (DBaaS Jakarta, pooler port `6432`) + **Drizzle ORM** (`drizzle-kit` migrations)
- **Autentikasi:** **Better Auth** (session tersimpan di PostgreSQL, cookie-based SSR + server-side RBAC 8 peran)
- **Penyimpanan Dokumen:** **Vercel Blob Private Store** (`@vercel/blob` client direct upload + streaming terotorisasi)

## Menjalankan Secara Lokal

1. Salin `.env.example` menjadi `.env.local` dan lengkapi nilainya (jangan pernah commit `.env.local`).
2. Pasang dependensi dan jalankan migrasi database:

```bash
npm install
npm run db:migrate
```

3. Jalankan server pengembangan & verifikasi:

```bash
npm run dev
npm run lint
npm run typecheck
npm run test
```

## Dokumen Proyek

- [Desain_Sistem_Manajemen_Aset_UNUGHA_Cilacap.docx](./Desain_Sistem_Manajemen_Aset_UNUGHA_Cilacap.docx)
- [Task_Plan_SIM_Aset_UNUGHA_Vercel_Supabase.md](./Task_Plan_SIM_Aset_UNUGHA_Vercel_Supabase.md)
- [Rencana Implementasi Vercel & GitHub](./docs/plans/2026-11-27-rencana-implementasi-vercel-github.md)
