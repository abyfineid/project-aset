"use client";

import { useActionState } from "react";
import { registerAssetAction, type AssetActionState } from "@/app/assets/actions";

const initialState: AssetActionState = {};

export function AssetRegisterForm({
  categories,
  units,
  locations,
  vendors,
  fundingSources,
}: {
  categories: Array<{ id: string; code: string; name: string }>;
  units: Array<{ id: string; code: string; name: string }>;
  locations: Array<{ id: string; code: string; name: string }>;
  vendors: Array<{ id: string; code: string; name: string }>;
  fundingSources: Array<{ id: string; code: string; name: string }>;
}) {
  const [state, formAction, pending] = useActionState(registerAssetAction, initialState);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form
      action={formAction}
      className="space-y-6 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium">Nama Aset *</label>
          <input
            name="assetName"
            required
            placeholder="mis. Laptop Dell Latitude 5440"
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Kategori Aset *</label>
          <select
            name="categoryId"
            required
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          >
            <option value="">-- Pilih Kategori --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} - {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium">Nomor Seri (Opsional)</label>
          <input
            name="serialNumber"
            placeholder="Unik per kategori bila diisi"
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Merek</label>
          <input
            name="brand"
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Model</label>
          <input
            name="model"
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Tanggal Perolehan *</label>
          <input
            name="acquisitionDate"
            type="date"
            required
            defaultValue={today}
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Metode Perolehan *</label>
          <select
            name="acquisitionMethod"
            defaultValue="PEMBELIAN"
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          >
            <option value="PEMBELIAN">PEMBELIAN</option>
            <option value="HIBAH">HIBAH</option>
            <option value="TRANSFER">TRANSFER</option>
            <option value="LAINNYA">LAINNYA</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium">Vendor</label>
          <select
            name="vendorId"
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          >
            <option value="">-- Opsional --</option>
            {vendors.map((v) => (
              <option key={v.id} value={v.id}>
                {v.code} - {v.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium">Sumber Dana</label>
          <select
            name="fundingSourceId"
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          >
            <option value="">-- Opsional --</option>
            {fundingSources.map((f) => (
              <option key={f.id} value={f.id}>
                {f.code} - {f.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium">Nilai Perolehan (Rp)</label>
          <input
            name="acquisitionCost"
            type="number"
            min={0}
            step="0.01"
            defaultValue={0}
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Kondisi *</label>
          <select
            name="conditionCode"
            defaultValue="BAIK"
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          >
            <option value="BAIK">BAIK</option>
            <option value="RUSAK_RINGAN">RUSAK_RINGAN</option>
            <option value="RUSAK_BERAT">RUSAK_BERAT</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium">Unit Penempatan</label>
          <select
            name="currentUnitId"
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          >
            <option value="">-- Belum Ditempatkan --</option>
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.code} - {u.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium">Lokasi Penempatan</label>
          <select
            name="currentLocationId"
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          >
            <option value="">-- Belum Ditempatkan --</option>
            {locations.map((l) => (
              <option key={l.id} value={l.id}>
                {l.code} - {l.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium">Status Awal *</label>
          <select
            name="initialStatus"
            defaultValue="TERSEDIA"
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          >
            <option value="TERSEDIA">TERSEDIA</option>
            <option value="DIGUNAKAN">DIGUNAKAN</option>
            <option value="DRAFT">DRAFT</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium">Kode Lama / Legacy (Opsional)</label>
          <input
            name="legacyCode"
            placeholder="Bila berasal dari inventaris lama"
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium">Spesifikasi Teknis</label>
          <textarea
            name="specification"
            rows={2}
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium">Catatan / Alasan Registrasi *</label>
          <input
            name="reason"
            required
            defaultValue="Registrasi aset baru"
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
      </div>

      {state.error && (
        <p
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300"
        >
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
      >
        {pending ? "Membuat Kode & Menyimpan..." : "Simpan & Generate Kode Aset"}
      </button>
    </form>
  );
}
