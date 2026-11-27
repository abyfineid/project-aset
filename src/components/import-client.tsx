"use client";

import { useActionState, useState } from "react";
import {
  runMigrationImportAction,
  type ImportActionState,
} from "@/app/import/actions";
import type { MigrationRowReport } from "@/modules/migration/service";

const emptyState: ImportActionState = {};

function downloadExceptionsCsv(rows: MigrationRowReport[]) {
  const exceptions = rows.filter((r) => r.status === "FAILED" || r.status === "DUPLICATE");
  if (exceptions.length === 0) return;

  const header = "row_number,legacy_code,asset_name,status,reason";
  const lines = exceptions.map((r) =>
    [r.rowNumber, r.legacyCode, r.assetName, r.status, r.reason]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(","),
  );
  const blob = new Blob([`\uFEFF${header}\r\n${lines.join("\r\n")}`], {
    type: "text/csv; charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `exception-migrasi-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function ImportClient() {
  const [state, action, pending] = useActionState(runMigrationImportAction, emptyState);
  const [csvText, setCsvText] = useState("");

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setCsvText(text);
  }

  const summary = state.summary;

  return (
    <div className="space-y-6">
      <form
        action={action}
        className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">Unggah / Tempel Data CSV Migrasi</h2>
            <p className="text-xs text-zinc-500">
              Jalankan <strong>Simulasi (Dry-Run)</strong> terlebih dahulu untuk memeriksa
              referensi kategori/unit/lokasi serta duplikasi <code>legacy_code</code>.
            </p>
          </div>
          <a
            href="/api/import/template"
            className="rounded-md border border-zinc-300 px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            Unduh Template CSV Resmi
          </a>
        </div>

        <input
          name="csvFile"
          type="file"
          accept=".csv,text/csv"
          onChange={handleFileSelect}
          className="block text-xs"
        />

        <textarea
          name="csvText"
          rows={7}
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          placeholder="Atau tempel isi CSV di sini (baris pertama harus header kolom sesuai template)..."
          className="w-full rounded-lg border border-zinc-300 bg-white p-3 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-950"
        />

        {state.error && (
          <p className="rounded-md bg-red-500/10 px-3 py-2 text-xs text-red-700 dark:text-red-300">
            {state.error}
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            name="mode"
            value="DRY_RUN"
            disabled={pending}
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium hover:bg-zinc-100 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-950 dark:hover:bg-zinc-800"
          >
            {pending ? "Memproses..." : "1. Simulasi / Trial Import (Dry-Run)"}
          </button>
          <button
            type="submit"
            name="mode"
            value="COMMIT"
            disabled={pending}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {pending ? "Mengimpor..." : "2. Eksekusi Impor Final (Commit)"}
          </button>
        </div>
      </form>

      {summary && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-xs text-zinc-500 uppercase">Total Baris Input ({summary.mode})</p>
              <p className="mt-1 text-2xl font-bold">{summary.totalRows}</p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-xs text-emerald-600 uppercase">
                {summary.mode === "COMMIT" ? "Berhasil Diimpor" : "Lolos Validasi"}
              </p>
              <p className="mt-1 text-2xl font-bold text-emerald-600">
                {summary.importedOrValidCount}
              </p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-xs text-amber-600 uppercase">Duplikat (Dilewati)</p>
              <p className="mt-1 text-2xl font-bold text-amber-600">{summary.duplicateCount}</p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-xs text-red-600 uppercase">Gagal / Karantina</p>
              <p className="mt-1 text-2xl font-bold text-red-600">{summary.failedCount}</p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <h3 className="font-semibold">
              Laporan Rekonsiliasi Baris ({summary.importedOrValidCount} + {summary.duplicateCount} +{" "}
              {summary.failedCount} = {summary.totalRows})
            </h3>
            {summary.duplicateCount + summary.failedCount > 0 && (
              <button
                type="button"
                onClick={() => downloadExceptionsCsv(summary.results)}
                className="rounded-md border border-zinc-300 px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
              >
                Unduh Exception CSV ({summary.duplicateCount + summary.failedCount})
              </button>
            )}
          </div>

          <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200 bg-zinc-50 uppercase dark:border-zinc-800 dark:bg-zinc-950">
                <tr>
                  <th className="px-3 py-2">Baris</th>
                  <th className="px-3 py-2">Legacy Code</th>
                  <th className="px-3 py-2">Nama Aset</th>
                  <th className="px-3 py-2">Kode Aset Baru</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {summary.results.map((r) => (
                  <tr key={`${r.rowNumber}-${r.legacyCode}`} className="border-b border-zinc-100 dark:border-zinc-800">
                    <td className="px-3 py-2 font-mono">{r.rowNumber}</td>
                    <td className="px-3 py-2 font-mono">{r.legacyCode}</td>
                    <td className="px-3 py-2">{r.assetName}</td>
                    <td className="px-3 py-2 font-mono font-semibold">
                      {r.generatedAssetCode ?? "-"}
                    </td>
                    <td className="px-3 py-2 font-semibold">{r.status}</td>
                    <td className="px-3 py-2 text-zinc-600 dark:text-zinc-400">{r.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
