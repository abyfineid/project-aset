import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import {
  completeMaintenanceAction,
  startMaintenanceAction,
} from "@/app/maintenance/actions";
import { AppShell } from "@/components/app-shell";
import { CreateMaintenanceForm } from "@/components/maintenance-forms";
import { getAuthenticatedContext } from "@/lib/auth-session";
import { hasActionPermission } from "@/lib/rbac";
import { listAssets } from "@/modules/assets/service";
import { listMaintenanceOrders } from "@/modules/maintenance/service";
import { listMasterData } from "@/modules/master/service";

async function MaintenanceContent() {
  const ctx = await getAuthenticatedContext();
  if (!ctx) redirect("/login");

  const [orders, assetList, masters] = await Promise.all([
    listMaintenanceOrders(ctx),
    listAssets(ctx, { page: 1, pageSize: 100 }),
    listMasterData(ctx),
  ]);

  const canRequest = hasActionPermission(ctx.roles, "maintenance:request");
  const canExecute =
    hasActionPermission(ctx.roles, "maintenance:execute") ||
    hasActionPermission(ctx.roles, "tx:process");

  return (
    <AppShell ctx={ctx}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Pemeliharaan &amp; Work Order</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Pelaporan kerusakan, penugasan teknisi/vendor, biaya perbaikan, dan hasil uji.
          </p>
        </div>

        {canRequest && <CreateMaintenanceForm assets={assetList.items} />}

        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="rounded-xl border border-zinc-200 bg-white p-6 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
              Belum ada work order pemeliharaan.
            </div>
          ) : (
            orders.map((o) => (
              <div
                key={o.maintenanceId}
                className="space-y-3 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold">{o.orderNo}</span>
                    <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs font-medium dark:bg-zinc-800">
                      {o.status}
                    </span>
                    <span className="rounded bg-amber-500/10 px-2 py-0.5 text-xs text-amber-700 dark:text-amber-300">
                      {o.urgency}
                    </span>
                  </div>
                  <Link
                    href={`/assets/${o.assetId}`}
                    className="text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400"
                  >
                    {o.assetCode} - {o.assetName}
                  </Link>
                </div>

                <p className="text-sm">
                  <strong>Gejala:</strong> {o.symptom}
                </p>

                {o.status === "COMPLETED" && (
                  <div className="rounded-lg bg-zinc-50 p-3 text-xs space-y-1 dark:bg-zinc-950">
                    <p>
                      <strong>Diagnosis:</strong> {o.diagnosis} · <strong>Tindakan:</strong>{" "}
                      {o.actionTaken}
                    </p>
                    <p>
                      <strong>Biaya:</strong> Rp {Number(o.cost).toLocaleString("id-ID")}
                    </p>
                  </div>
                )}

                {canExecute && o.status === "OPEN" && (
                  <form action={startMaintenanceAction} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="maintenanceId" value={o.maintenanceId} />
                    <select
                      name="vendorId"
                      className="rounded-md border px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                    >
                      <option value="">-- Teknisi Internal --</option>
                      {masters.vendors.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name}
                        </option>
                      ))}
                    </select>
                    <button className="rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-900">
                      Mulai Kerjakan
                    </button>
                  </form>
                )}

                {canExecute && o.status === "IN_PROGRESS" && (
                  <form action={completeMaintenanceAction} className="grid gap-2 rounded-lg border border-zinc-200 p-3 sm:grid-cols-3 dark:border-zinc-800">
                    <input type="hidden" name="maintenanceId" value={o.maintenanceId} />
                    <input name="diagnosis" required placeholder="Diagnosis" className="rounded border px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950" />
                    <input name="actionTaken" required placeholder="Tindakan Perbaikan" className="rounded border px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950" />
                    <input name="testResult" required placeholder="Hasil Uji Layak" className="rounded border px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950" />
                    <input name="cost" type="number" min={0} defaultValue={0} placeholder="Biaya (Rp)" className="rounded border px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950" />
                    <select name="finalAssetStatus" className="rounded border px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950">
                      <option value="DIGUNAKAN">Kembali DIGUNAKAN</option>
                      <option value="TERSEDIA">Kembali TERSEDIA</option>
                      <option value="RUSAK">Dinyatakan RUSAK</option>
                    </select>
                    <button className="rounded bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700">
                      Selesaikan Work Order
                    </button>
                  </form>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}

export default function MaintenancePage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-zinc-500">Memuat data pemeliharaan...</div>}>
      <MaintenanceContent />
    </Suspense>
  );
}
