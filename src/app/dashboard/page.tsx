import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { getAuthenticatedContext } from "@/lib/auth-session";
import { hasActionPermission } from "@/lib/rbac";
import { getDashboardSummary } from "@/modules/assets/service";

async function DashboardContent() {
  const ctx = await getAuthenticatedContext();
  if (!ctx) {
    redirect("/login");
  }

  const canReadAssets = hasActionPermission(ctx.roles, "asset:read");
  const summary = canReadAssets ? await getDashboardSummary(ctx) : null;

  return (
    <AppShell ctx={ctx}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Dashboard Operasional</h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Ringkasan register aset sesuai kewenangan dan lingkup unit Anda.
            </p>
          </div>
          <div className="flex gap-2">
            {hasActionPermission(ctx.roles, "asset:register") && (
              <Link
                href="/assets/new"
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
              >
                + Registrasi Aset
              </Link>
            )}
            <Link
              href="/assets"
              className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800"
            >
              Lihat Register
            </Link>
          </div>
        </div>

        {!summary ? (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200">
            Akun Anda belum memiliki peran baca aset yang aktif. Hubungi Admin Sistem.
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                <p className="text-xs font-medium text-zinc-500 uppercase">Total Aset Aktif</p>
                <p className="mt-2 text-3xl font-bold">{summary.totalActive}</p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                <p className="text-xs font-medium text-zinc-500 uppercase">Transaksi Menunggu</p>
                <p className="mt-2 text-3xl font-bold">{summary.pendingTransactions}</p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                <p className="text-xs font-medium text-zinc-500 uppercase">Kondisi Baik</p>
                <p className="mt-2 text-3xl font-bold">
                  {summary.byCondition.find((c) => c.condition === "BAIK")?.count ?? 0}
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                <p className="text-xs font-medium text-zinc-500 uppercase">Rusak Ringan/Berat</p>
                <p className="mt-2 text-3xl font-bold">
                  {summary.byCondition
                    .filter((c) => c.condition !== "BAIK")
                    .reduce((acc, item) => acc + item.count, 0)}
                </p>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                <h2 className="font-semibold">Distribusi Status Aset</h2>
                <div className="mt-4 space-y-2 text-sm">
                  {summary.byStatus.length === 0 ? (
                    <p className="text-zinc-500">Belum ada data aset terdaftar.</p>
                  ) : (
                    summary.byStatus.map((row) => (
                      <div key={row.status} className="flex justify-between border-b border-zinc-100 py-1.5 dark:border-zinc-800">
                        <span>{row.status}</span>
                        <span className="font-semibold">{row.count}</span>
                      </div>
                    ))
                  )}
                </div>
              </section>

              <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                <h2 className="font-semibold">Distribusi Kondisi Fisik</h2>
                <div className="mt-4 space-y-2 text-sm">
                  {summary.byCondition.length === 0 ? (
                    <p className="text-zinc-500">Belum ada data kondisi aset.</p>
                  ) : (
                    summary.byCondition.map((row) => (
                      <div key={row.condition} className="flex justify-between border-b border-zinc-100 py-1.5 dark:border-zinc-800">
                        <span>{row.condition}</span>
                        <span className="font-semibold">{row.count}</span>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl p-8 text-sm text-zinc-500">
          Memuat dashboard operasional...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
