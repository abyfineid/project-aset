"use client";

import { useActionState } from "react";
import {
  proposeDisposalAction,
  proposeLoanAction,
  proposeTransferAction,
  type TxActionState,
} from "@/app/transactions/actions";

const emptyState: TxActionState = {};

function Feedback({ state }: { state: TxActionState }) {
  if (state.error) return <p className="text-xs text-red-600">{state.error}</p>;
  if (state.message) return <p className="text-xs text-emerald-600">{state.message}</p>;
  return null;
}

export function TransferForm({
  assets,
  units,
  locations,
}: {
  assets: Array<{ assetId: string; assetCode: string; assetName: string; assetStatus: string }>;
  units: Array<{ id: string; code: string; name: string }>;
  locations: Array<{ id: string; code: string; name: string }>;
}) {
  const [state, action, pending] = useActionState(proposeTransferAction, emptyState);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form action={action} className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="font-semibold">Ajukan Mutasi Aset</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <select name="assetId" required className="rounded-md border px-3 py-2 text-sm sm:col-span-2 dark:border-zinc-700 dark:bg-zinc-950">
          <option value="">-- Pilih Aset --</option>
          {assets
            .filter((a) => ["TERSEDIA", "DIGUNAKAN"].includes(a.assetStatus))
            .map((a) => (
              <option key={a.assetId} value={a.assetId}>
                {a.assetCode} - {a.assetName} ({a.assetStatus})
              </option>
            ))}
        </select>
        <select name="toUnitId" required className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950">
          <option value="">-- Unit Tujuan --</option>
          {units.map((u) => (
            <option key={u.id} value={u.id}>
              {u.code} - {u.name}
            </option>
          ))}
        </select>
        <select name="toLocationId" required className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950">
          <option value="">-- Lokasi Tujuan --</option>
          {locations.map((l) => (
            <option key={l.id} value={l.id}>
              {l.code} - {l.name}
            </option>
          ))}
        </select>
        <input name="effectiveDate" type="date" required defaultValue={today} className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
        <input name="reason" required minLength={5} placeholder="Alasan pemindahan" className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
      </div>
      <Feedback state={state} />
      <button disabled={pending} className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-60">
        {pending ? "Mengajukan..." : "Ajukan Mutasi"}
      </button>
    </form>
  );
}

export function LoanForm({
  assets,
  units,
  locations,
}: {
  assets: Array<{ assetId: string; assetCode: string; assetName: string; assetStatus: string }>;
  units: Array<{ id: string; code: string; name: string }>;
  locations: Array<{ id: string; code: string; name: string }>;
}) {
  const [state, action, pending] = useActionState(proposeLoanAction, emptyState);

  return (
    <form action={action} className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="font-semibold">Ajukan Peminjaman Aset</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <select name="assetId" required className="rounded-md border px-3 py-2 text-sm sm:col-span-2 dark:border-zinc-700 dark:bg-zinc-950">
          <option value="">-- Pilih Aset Tersedia --</option>
          {assets
            .filter((a) => a.assetStatus === "TERSEDIA")
            .map((a) => (
              <option key={a.assetId} value={a.assetId}>
                {a.assetCode} - {a.assetName}
              </option>
            ))}
        </select>
        <select name="toUnitId" className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950">
          <option value="">-- Unit Peminjam (Opsional) --</option>
          {units.map((u) => (
            <option key={u.id} value={u.id}>
              {u.code} - {u.name}
            </option>
          ))}
        </select>
        <select name="toLocationId" className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950">
          <option value="">-- Lokasi Pemakaian (Opsional) --</option>
          {locations.map((l) => (
            <option key={l.id} value={l.id}>
              {l.code} - {l.name}
            </option>
          ))}
        </select>
        <input name="dueDate" type="date" required className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
        <input name="reason" required minLength={5} placeholder="Keperluan peminjaman" className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
      </div>
      <Feedback state={state} />
      <button disabled={pending} className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 disabled:opacity-60">
        {pending ? "Mengajukan..." : "Ajukan Peminjaman"}
      </button>
    </form>
  );
}

export function DisposalForm({
  assets,
}: {
  assets: Array<{ assetId: string; assetCode: string; assetName: string; assetStatus: string }>;
}) {
  const [state, action, pending] = useActionState(proposeDisposalAction, emptyState);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form action={action} className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="font-semibold">Usulkan Penghapusan Aset</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        <select name="assetId" required className="rounded-md border px-3 py-2 text-sm sm:col-span-3 dark:border-zinc-700 dark:bg-zinc-950">
          <option value="">-- Pilih Aset --</option>
          {assets
            .filter((a) => !["DIHAPUS", "DIUSULKAN_HAPUS", "DIPINJAM", "DALAM_PEMELIHARAAN"].includes(a.assetStatus))
            .map((a) => (
              <option key={a.assetId} value={a.assetId}>
                {a.assetCode} - {a.assetName} ({a.assetStatus})
              </option>
            ))}
        </select>
        <select name="disposalCategory" className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950">
          <option value="RUSAK_BERAT">RUSAK_BERAT</option>
          <option value="TIDAK_EKONOMIS">TIDAK_EKONOMIS</option>
          <option value="USANG">USANG</option>
          <option value="HILANG">HILANG</option>
          <option value="LAINNYA">LAINNYA</option>
        </select>
        <input name="effectiveDate" type="date" required defaultValue={today} className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
        <input name="reason" required minLength={5} placeholder="Alasan penghapusan" className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
      </div>
      <Feedback state={state} />
      <button disabled={pending} className="rounded-lg bg-red-600 px-4 py-2 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-60">
        {pending ? "Mengusulkan..." : "Ajukan Penghapusan"}
      </button>
    </form>
  );
}
