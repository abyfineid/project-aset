import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { ASSET_STATUSES } from "@/db/schema/assets";
import { getAuthenticatedContext } from "@/lib/auth-session";
import { hasActionPermission } from "@/lib/rbac";
import { listAssets } from "@/modules/assets/service";
import { listMasterData } from "@/modules/master/service";

async function AssetsListContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const ctx = await getAuthenticatedContext();
  if (!ctx) redirect("/login");
  if (!hasActionPermission(ctx.roles, "asset:read")) redirect("/dashboard");

  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const categoryId = typeof params.categoryId === "string" ? params.categoryId : "";
  const unitId = typeof params.unitId === "string" ? params.unitId : "";
  const status = typeof params.status === "string" ? params.status : "";
  const page = typeof params.page === "string" ? Number(params.page) || 1 : 1;

  const [result, masters] = await Promise.all([
    listAssets(ctx, { q, categoryId, unitId, status, page }),
    listMasterData(ctx),
  ]);

  return (
    <AppShell ctx={ctx}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Register Aset ({result.total})</h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Pencarian berdasarkan kode aset, nama, nomor seri, kategori, unit, atau status.
            </p>
          </div>
          {hasActionPermission(ctx.roles, "asset:register") && (
            <Link
              href="/assets/new"
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
            >
              + Registrasi Aset Baru
            </Link>
          )}
        </div>

        <form className="grid gap-3 rounded-xl border border-zinc-200 bg-white p-4 sm:grid-cols-5 dark:border-zinc-800 dark:bg-zinc-900">
          <input
            name="q"
            defaultValue={q}
            placeholder="Cari kode / nama / serial..."
            className="rounded-md border px-3 py-2 text-sm sm:col-span-2 dark:border-zinc-700 dark:bg-zinc-950"
          />
          <select
            name="categoryId"
            defaultValue={categoryId}
            className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          >
            <option value="">Semua Kategori</option>
            {masters.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} - {c.name}
              </option>
            ))}
          </select>
          <select
            name="unitId"
            defaultValue={unitId}
            className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          >
            <option value="">Semua Unit</option>
            {masters.units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.code} - {u.name}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <select
              name="status"
              defaultValue={status}
              className="w-full rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="">Semua Status</option>
              {ASSET_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
            >
              Cari
            </button>
          </div>
        </form>

        <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase dark:border-zinc-800 dark:bg-zinc-950">
              <tr>
                <th className="px-4 py-3">Kode Aset</th>
                <th className="px-4 py-3">Nama Aset</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Unit / Lokasi</th>
                <th className="px-4 py-3">Kondisi</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {result.items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-zinc-500">
                    Belum ada aset yang cocok dengan kriteria pencarian.
                  </td>
                </tr>
              ) : (
                result.items.map((item) => (
                  <tr key={item.assetId} className="border-b border-zinc-100 dark:border-zinc-800">
                    <td className="px-4 py-3 font-mono text-xs font-semibold">
                      {item.assetCode}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{item.assetName}</p>
                      {item.serialNumber && (
                        <p className="text-xs text-zinc-500">SN: {item.serialNumber}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs">{item.categoryName ?? "-"}</td>
                    <td className="px-4 py-3 text-xs">
                      <p>{item.unitName ?? "-"}</p>
                      <p className="text-zinc-500">{item.locationName ?? "Belum ditempatkan"}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">{item.conditionCode}</td>
                    <td className="px-4 py-3 text-xs font-medium">{item.assetStatus}</td>
                    <td className="px-4 py-3 text-xs">
                      <Link
                        href={`/assets/${item.assetId}`}
                        className="font-medium text-emerald-600 hover:underline dark:text-emerald-400"
                      >
                        Detail &amp; QR
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}

export default function AssetsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-zinc-500">Memuat register aset...</div>}>
      <AssetsListContent searchParams={searchParams} />
    </Suspense>
  );
}
