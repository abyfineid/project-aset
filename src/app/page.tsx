import Link from "next/link";
import { ShieldCheck, QrCode, Database, FileCheck2 } from "lucide-react";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-4xl space-y-10">
        <header className="space-y-4">
          <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            SIMASET-UNUGHA v0.2 · Modul Inti
          </span>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Sistem Informasi Manajemen Aset
            <span className="block text-emerald-600 dark:text-emerald-400">
              UNUGHA Cilacap
            </span>
          </h1>
          <p className="max-w-2xl text-base text-zinc-600 dark:text-zinc-400">
            Basis data induk aset kampus terpusat dengan penelusuran siklus hidup lengkap:
            registrasi, label QR, dokumen privat terenkripsi, mutasi, pemeliharaan,
            stock opname, penghapusan, dan jejak audit.
          </p>
        </header>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700"
          >
            Masuk ke Sistem
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-lg border border-zinc-300 bg-white px-5 py-2.5 text-sm font-medium text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            Buka Dashboard
          </Link>
          <Link
            href="/setup"
            className="inline-flex items-center justify-center rounded-lg border border-zinc-200 px-4 py-2.5 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900"
          >
            Setup Admin Awal
          </Link>
        </div>

        <section className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <Database className="mb-3 h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="font-semibold">Single Source of Truth</h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              PostgreSQL relasional dengan kode aset unik atomik, histori penempatan, dan
              audit log append-only.
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <ShieldCheck className="mb-3 h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="font-semibold">RBAC 8 Peran &amp; Pemisahan Tugas</h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Pembatasan lingkup unit/lokasi di sisi server serta pemisahan pemohon dan
              penyetuju transaksi.
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <QrCode className="mb-3 h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="font-semibold">Pelabelan QR &amp; Stock Opname</h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Identitas aset konsisten lintas perubahan struktur unit untuk pemeriksaan
              fisik cepat.
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <FileCheck2 className="mb-3 h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="font-semibold">Dokumen Privat Terproteksi</h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Foto, faktur, BAST, dan garansi disimpan pada Vercel Blob Private Store
              dengan otorisasi sesi.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
