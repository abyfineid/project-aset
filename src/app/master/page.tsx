import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import {
  CategoryForm,
  FundingSourceForm,
  LocationForm,
  OrgUnitForm,
  VendorForm,
} from "@/components/master-forms";
import { getAuthenticatedContext } from "@/lib/auth-session";
import { hasActionPermission } from "@/lib/rbac";
import { listMasterData } from "@/modules/master/service";

async function MasterContent() {
  const ctx = await getAuthenticatedContext();
  if (!ctx) redirect("/login");
  if (!hasActionPermission(ctx.roles, "master:read")) {
    redirect("/dashboard");
  }

  const canManage = hasActionPermission(ctx.roles, "master:manage");
  const data = await listMasterData(ctx);

  return (
    <AppShell ctx={ctx}>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold">Data Master Kampus</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Master organisasi, lokasi, kategori aset, vendor, dan sumber dana.
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">1. Unit Organisasi ({data.units.length})</h2>
          {canManage && <OrgUnitForm units={data.units} />}
          <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase dark:border-zinc-800 dark:bg-zinc-950">
                <tr>
                  <th className="px-4 py-2">Kode</th>
                  <th className="px-4 py-2">Nama Unit</th>
                  <th className="px-4 py-2">Tipe</th>
                  <th className="px-4 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.units.map((u) => (
                  <tr key={u.id} className="border-b border-zinc-100 dark:border-zinc-800">
                    <td className="px-4 py-2 font-mono text-xs">{u.code}</td>
                    <td className="px-4 py-2">{u.name}</td>
                    <td className="px-4 py-2 text-xs">{u.unitType}</td>
                    <td className="px-4 py-2 text-xs">{u.isActive ? "Aktif" : "Nonaktif"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">2. Lokasi ({data.locs.length})</h2>
          {canManage && <LocationForm units={data.units} />}
          <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase dark:border-zinc-800 dark:bg-zinc-950">
                <tr>
                  <th className="px-4 py-2">Kode</th>
                  <th className="px-4 py-2">Nama Lokasi</th>
                  <th className="px-4 py-2">Kampus / Gedung / Ruang</th>
                  <th className="px-4 py-2">Tipe</th>
                </tr>
              </thead>
              <tbody>
                {data.locs.map((l) => (
                  <tr key={l.id} className="border-b border-zinc-100 dark:border-zinc-800">
                    <td className="px-4 py-2 font-mono text-xs">{l.code}</td>
                    <td className="px-4 py-2">{l.name}</td>
                    <td className="px-4 py-2 text-xs">
                      {[l.campus, l.building, l.floor, l.room].filter(Boolean).join(" / ")}
                    </td>
                    <td className="px-4 py-2 text-xs">{l.locationType}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">3. Kategori Aset ({data.categories.length})</h2>
          {canManage && <CategoryForm />}
          <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase dark:border-zinc-800 dark:bg-zinc-950">
                <tr>
                  <th className="px-4 py-2">Kode</th>
                  <th className="px-4 py-2">Nama Kategori</th>
                  <th className="px-4 py-2">Kapitalisasi</th>
                  <th className="px-4 py-2">Masa Manfaat</th>
                </tr>
              </thead>
              <tbody>
                {data.categories.map((c) => (
                  <tr key={c.id} className="border-b border-zinc-100 dark:border-zinc-800">
                    <td className="px-4 py-2 font-mono text-xs">{c.code}</td>
                    <td className="px-4 py-2">{c.name}</td>
                    <td className="px-4 py-2 text-xs">{c.isCapitalizable ? "Ya" : "Nonkapital"}</td>
                    <td className="px-4 py-2 text-xs">
                      {c.defaultUsefulLifeMonths ? `${c.defaultUsefulLifeMonths} bln` : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="grid gap-6 md:grid-cols-2">
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">4. Vendor ({data.vendors.length})</h2>
            {canManage && <VendorForm />}
            <ul className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 bg-white text-sm dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
              {data.vendors.map((v) => (
                <li key={v.id} className="flex justify-between px-4 py-2">
                  <span>{v.name}</span>
                  <span className="font-mono text-xs text-zinc-500">{v.code}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold">5. Sumber Dana ({data.fundingSources.length})</h2>
            {canManage && <FundingSourceForm />}
            <ul className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 bg-white text-sm dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
              {data.fundingSources.map((f) => (
                <li key={f.id} className="flex justify-between px-4 py-2">
                  <span>{f.name}</span>
                  <span className="font-mono text-xs text-zinc-500">{f.code}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </AppShell>
  );
}

export default function MasterPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-zinc-500">Memuat data master...</div>}>
      <MasterContent />
    </Suspense>
  );
}
