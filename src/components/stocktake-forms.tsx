"use client";

import { useActionState, useState } from "react";
import {
  createStocktakeAction,
  recordScanAction,
  type StocktakeActionState,
} from "@/app/stocktakes/actions";

const emptyState: StocktakeActionState = {};

export function CreateStocktakeForm({
  units,
  locations,
}: {
  units: Array<{ id: string; code: string; name: string }>;
  locations: Array<{ id: string; code: string; name: string }>;
}) {
  const [state, action, pending] = useActionState(createStocktakeAction, emptyState);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form
      action={action}
      className="space-y-3 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <h2 className="font-semibold">Buat Sesi Stock Opname Baru</h2>
      <div className="grid gap-3 sm:grid-cols-4">
        <input
          name="title"
          required
          placeholder="mis. Opname Semester Gasal 2026"
          className="rounded-md border px-3 py-2 text-sm sm:col-span-2 dark:border-zinc-700 dark:bg-zinc-950"
        />
        <input
          name="periodStart"
          type="date"
          required
          defaultValue={today}
          className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        />
        <input
          name="periodEnd"
          type="date"
          required
          defaultValue={today}
          className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        />
        <select
          name="scopeUnitId"
          className="rounded-md border px-3 py-2 text-sm sm:col-span-2 dark:border-zinc-700 dark:bg-zinc-950"
        >
          <option value="">-- Seluruh Unit --</option>
          {units.map((u) => (
            <option key={u.id} value={u.id}>
              {u.code} - {u.name}
            </option>
          ))}
        </select>
        <select
          name="scopeLocationId"
          className="rounded-md border px-3 py-2 text-sm sm:col-span-2 dark:border-zinc-700 dark:bg-zinc-950"
        >
          <option value="">-- Seluruh Lokasi --</option>
          {locations.map((l) => (
            <option key={l.id} value={l.id}>
              {l.code} - {l.name}
            </option>
          ))}
        </select>
      </div>
      {state.error && <p className="text-xs text-red-600">{state.error}</p>}
      <button
        disabled={pending}
        className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
      >
        {pending ? "Membuat Sesi..." : "Mulai Sesi Opname"}
      </button>
    </form>
  );
}

export function StocktakeScanForm({
  stocktakeId,
  locations,
}: {
  stocktakeId: string;
  locations: Array<{ id: string; code: string; name: string }>;
}) {
  const [state, action, pending] = useActionState(recordScanAction, emptyState);
  const [code, setCode] = useState("");

  return (
    <form
      action={action}
      className="space-y-3 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <input type="hidden" name="stocktakeId" value={stocktakeId} />
      <h2 className="font-semibold">Input / Scan Kode Aset Lapangan</h2>
      <div className="grid gap-3 sm:grid-cols-4">
        <input
          name="scannedCode"
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Scan QR / Ketik Kode (mis. UGH-ELK-2026-000001)"
          className="rounded-md border px-3 py-2 font-mono text-sm sm:col-span-2 dark:border-zinc-700 dark:bg-zinc-950"
        />
        <select
          name="observedLocationId"
          className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        >
          <option value="">-- Lokasi Aktual --</option>
          {locations.map((l) => (
            <option key={l.id} value={l.id}>
              {l.code} - {l.name}
            </option>
          ))}
        </select>
        <select
          name="observedCondition"
          defaultValue="BAIK"
          className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        >
          <option value="BAIK">BAIK</option>
          <option value="RUSAK_RINGAN">RUSAK_RINGAN</option>
          <option value="RUSAK_BERAT">RUSAK_BERAT</option>
        </select>
        <input
          name="notes"
          placeholder="Catatan temuan (opsional)"
          className="rounded-md border px-3 py-2 text-sm sm:col-span-3 dark:border-zinc-700 dark:bg-zinc-950"
        />
        <button
          disabled={pending}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {pending ? "Mencatat..." : "Simpan Pemeriksaan"}
        </button>
      </div>
      {state.error && <p className="text-xs text-red-600">{state.error}</p>}
      {state.message && <p className="text-xs text-emerald-600">{state.message}</p>}
    </form>
  );
}
