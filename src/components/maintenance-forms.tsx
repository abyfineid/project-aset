"use client";

import { useActionState } from "react";
import {
  createMaintenanceAction,
  type MaintActionState,
} from "@/app/maintenance/actions";

const emptyState: MaintActionState = {};

export function CreateMaintenanceForm({
  assets,
}: {
  assets: Array<{ assetId: string; assetCode: string; assetName: string; assetStatus: string }>;
}) {
  const [state, action, pending] = useActionState(createMaintenanceAction, emptyState);

  return (
    <form
      action={action}
      className="space-y-3 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <h2 className="font-semibold">Laporkan Kerusakan / Ajukan Pemeliharaan</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        <select
          name="assetId"
          required
          className="rounded-md border px-3 py-2 text-sm sm:col-span-2 dark:border-zinc-700 dark:bg-zinc-950"
        >
          <option value="">-- Pilih Aset --</option>
          {assets
            .filter((a) => a.assetStatus !== "DIHAPUS")
            .map((a) => (
              <option key={a.assetId} value={a.assetId}>
                {a.assetCode} - {a.assetName} ({a.assetStatus})
              </option>
            ))}
        </select>
        <select
          name="urgency"
          defaultValue="NORMAL"
          className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        >
          <option value="LOW">LOW</option>
          <option value="NORMAL">NORMAL</option>
          <option value="HIGH">HIGH</option>
          <option value="CRITICAL">CRITICAL</option>
        </select>
        <textarea
          name="symptom"
          required
          minLength={5}
          rows={2}
          placeholder="Gejala kerusakan atau kebutuhan servis..."
          className="rounded-md border px-3 py-2 text-sm sm:col-span-3 dark:border-zinc-700 dark:bg-zinc-950"
        />
      </div>
      {state.error && <p className="text-xs text-red-600">{state.error}</p>}
      {state.message && <p className="text-xs text-emerald-600">{state.message}</p>}
      <button
        disabled={pending}
        className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
      >
        {pending ? "Mengirim..." : "Buat Work Order"}
      </button>
    </form>
  );
}
