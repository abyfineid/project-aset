import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { getAuthenticatedContext } from "@/lib/auth-session";
import { hasActionPermission } from "@/lib/rbac";
import { getOperationalKpisAndReports } from "@/modules/reports/service";

async function ReportsContent() {
  const ctx = await getAuthenticatedContext();
  if (!ctx) redirect("/login");
  if (!hasActionPermission(ctx.roles, "asset:read")) redirect("/dashboard");

  const data = await getOperationalKpisAndReports(ctx);
  const canExport = hasActionPermission(ctx.roles, "export:data");

  const locationCompleteness =
    data.kpi.totalActive > 0
      ? Math.round(
          ((data.kpi.totalActive - data.kpi.withoutLocation) / data.kpi.totalActive) * 100,
        )
      : 100;

  return (
    <AppShell ctx={ctx}>
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Laporan, KPI &amp; Jejak Audit</h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Indikator kualitas data, pengecualian aset rusak/tanpa lokasi, ekspor CSV
              terkontrol, dan log aktivitas sistem.
            </p>
          </div>
          {canExport && (
            <a
              href="/api/reports/export"
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
            >
              Ekspor Register CSV (Excel)
            </a>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-xs text-zinc-500 uppercase">Kelengkapan Lokasi</p>
            <p className="mt-2 text-2xl font-bold">{locationCompleteness}%</p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-xs text-zinc-500 uppercase">Tanpa Lokasi Rinci</p>
            <p className="mt-2 text-2xl font-bold">{data.kpi.withoutLocation}</p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-xs text-zinc-500 uppercase">Tanpa Penanggung Jawab</p>
            <p className="mt-2 text-2xl font-bold">{data.kpi.withoutCustodian}</p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-xs text-zinc-500 uppercase">Aset Digunakan</p>
            <p className="mt-2 text-2xl font-bold">{data.kpi.inUseCount}</p>
          </div>
        </div>

        <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="font-semibold">Daftar Pengecualian (Rusak / Hilang / Belum Berlokasi)</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 text-xs uppercase dark:border-zinc-800">
                <tr>
                  <th className="py-2">Kode</th>
                  <th className="py-2">Nama Aset</th>
                  <th className="py-2">Kondisi</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Unit / Lokasi</th>
                </tr>
              </thead>
              <tbody>
                {data.damagedOrIdle.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-4 text-center text-zinc-500">
                      Tidak ada aset pengecualian.
                    </td>
                  </tr>
                ) : (
                  data.damagedOrIdle.map((a) => (
                    <tr key={a.assetId} className="border-b border-zinc-100 dark:border-zinc-800">
                      <td className="py-2 font-mono text-xs">
                        <Link href={`/assets/${a.assetId}`} className="text-emerald-600 hover:underline">
                          {a.assetCode}
                        </Link>
                      </td>
                      <td className="py-2">{a.assetName}</td>
                      <td className="py-2 text-xs">{a.conditionCode}</td>
                      <td className="py-2 text-xs">{a.assetStatus}</td>
                      <td className="py-2 text-xs">{[a.unitName, a.locationName].filter(Boolean).join(" / ") || "-"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {data.canReadAudit && (
          <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="font-semibold">Audit Trail Terbaru (Append-Only)</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-200 uppercase dark:border-zinc-800">
                  <tr>
                    <th className="py-2">Waktu (WIB)</th>
                    <th className="py-2">Aksi</th>
                    <th className="py-2">Entitas</th>
                    <th className="py-2">Aktor / Role</th>
                    <th className="py-2">Alasan</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentAudits.map((log) => (
                    <tr key={log.logId} className="border-b border-zinc-100 dark:border-zinc-800">
                      <td className="py-2 font-mono">
                        {new Date(log.eventAt).toLocaleString("id-ID", {
                          timeZone: "Asia/Jakarta",
                        })}
                      </td>
                      <td className="py-2 font-semibold">{log.action}</td>
                      <td className="py-2 font-mono">
                        {log.entityType}:{log.entityId.slice(0, 8)}
                      </td>
                      <td className="py-2">{log.actorRole ?? log.actorId ?? "-"}</td>
                      <td className="py-2 text-zinc-500">{log.reason ?? "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}

export default function ReportsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-zinc-500">Memuat laporan...</div>}>
      <ReportsContent />
    </Suspense>
  );
}
