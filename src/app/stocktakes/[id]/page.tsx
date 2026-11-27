import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { closeStocktakeAction } from "@/app/stocktakes/actions";
import { AppShell } from "@/components/app-shell";
import { StocktakeScanForm } from "@/components/stocktake-forms";
import { getAuthenticatedContext } from "@/lib/auth-session";
import { hasActionPermission } from "@/lib/rbac";
import { listMasterData } from "@/modules/master/service";
import { getStocktakeDetail } from "@/modules/stocktakes/service";

async function StocktakeDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const ctx = await getAuthenticatedContext();
  if (!ctx) redirect("/login");

  const { id } = await params;
  const [detail, masters] = await Promise.all([
    getStocktakeDetail(ctx, id),
    listMasterData(ctx),
  ]);

  if (!detail) notFound();

  const { session, expectedAssets, items } = detail;
  const canVerify = hasActionPermission(ctx.roles, "stocktake:verify");
  const canManage = hasActionPermission(ctx.roles, "stocktake:manage");

  return (
    <AppShell ctx={ctx}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link href="/stocktakes" className="text-xs text-emerald-600 hover:underline">
              &larr; Kembali ke Daftar Opname
            </Link>
            <h1 className="mt-1 text-2xl font-bold">{session.title}</h1>
            <p className="font-mono text-xs text-zinc-500">
              {session.sessionCode} · Status: {session.status} · Aset Diharapkan:{" "}
              {expectedAssets.length} · Tercatat Diperiksa: {items.length}
            </p>
          </div>
          {canManage && session.status === "OPEN" && (
            <form action={closeStocktakeAction}>
              <input type="hidden" name="stocktakeId" value={session.stocktakeId} />
              <button className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900">
                Tutup Sesi &amp; Tandai Aset Belum Scan
              </button>
            </form>
          )}
        </div>

        {canVerify && session.status === "OPEN" && (
          <StocktakeScanForm stocktakeId={session.stocktakeId} locations={masters.locs} />
        )}

        <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase dark:border-zinc-800 dark:bg-zinc-950">
              <tr>
                <th className="px-4 py-3">Kode Dipindai</th>
                <th className="px-4 py-3">Nama Aset</th>
                <th className="px-4 py-3">Kondisi Aktual</th>
                <th className="px-4 py-3">Klasifikasi Temuan</th>
                <th className="px-4 py-3">Catatan</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.itemId} className="border-b border-zinc-100 dark:border-zinc-800">
                  <td className="px-4 py-3 font-mono text-xs font-semibold">{item.scannedCode}</td>
                  <td className="px-4 py-3 text-xs">{item.assetName ?? "Tidak terdaftar di sistem"}</td>
                  <td className="px-4 py-3 text-xs">{item.observedCondition ?? "-"}</td>
                  <td className="px-4 py-3 text-xs font-semibold">{item.resultCode}</td>
                  <td className="px-4 py-3 text-xs text-zinc-500">{item.notes ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}

export default function StocktakeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-zinc-500">Memuat detail opname...</div>}>
      <StocktakeDetailContent params={params} />
    </Suspense>
  );
}
