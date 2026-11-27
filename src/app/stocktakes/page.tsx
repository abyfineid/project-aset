import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { CreateStocktakeForm } from "@/components/stocktake-forms";
import { getAuthenticatedContext } from "@/lib/auth-session";
import { hasActionPermission } from "@/lib/rbac";
import { listMasterData } from "@/modules/master/service";
import { listStocktakes } from "@/modules/stocktakes/service";

async function StocktakesContent() {
  const ctx = await getAuthenticatedContext();
  if (!ctx) redirect("/login");

  const [sessions, masters] = await Promise.all([
    listStocktakes(ctx),
    listMasterData(ctx),
  ]);

  const canManage = hasActionPermission(ctx.roles, "stocktake:manage");

  return (
    <AppShell ctx={ctx}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Stock Opname Fisik</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Sesi pemeriksaan fisik per unit/lokasi, klasifikasi temuan otomatis, dan
            rekonsiliasi aset hilang.
          </p>
        </div>

        {canManage && (
          <CreateStocktakeForm units={masters.units} locations={masters.locs} />
        )}

        <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase dark:border-zinc-800 dark:bg-zinc-950">
              <tr>
                <th className="px-4 py-3">Kode Sesi</th>
                <th className="px-4 py-3">Judul</th>
                <th className="px-4 py-3">Periode</th>
                <th className="px-4 py-3">Cakupan</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => (
                <tr key={s.stocktakeId} className="border-b border-zinc-100 dark:border-zinc-800">
                  <td className="px-4 py-3 font-mono text-xs font-semibold">{s.sessionCode}</td>
                  <td className="px-4 py-3">{s.title}</td>
                  <td className="px-4 py-3 text-xs">
                    {s.periodStart} s.d. {s.periodEnd}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {[s.unitName, s.locationName].filter(Boolean).join(" / ") || "Semua Unit"}
                  </td>
                  <td className="px-4 py-3 text-xs font-medium">{s.status}</td>
                  <td className="px-4 py-3 text-xs">
                    <Link
                      href={`/stocktakes/${s.stocktakeId}`}
                      className="font-medium text-emerald-600 hover:underline dark:text-emerald-400"
                    >
                      Buka Pemeriksaan
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}

export default function StocktakesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-zinc-500">Memuat daftar stock opname...</div>}>
      <StocktakesContent />
    </Suspense>
  );
}
