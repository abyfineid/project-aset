"use client";

import { useActionState } from "react";
import {
  createCategoryAction,
  createFundingSourceAction,
  createLocationAction,
  createOrgUnitAction,
  createVendorAction,
  type MasterActionState,
} from "@/app/master/actions";

const emptyState: MasterActionState = {};

function StatusBanner({ state }: { state: MasterActionState }) {
  if (state.error) {
    return (
      <p className="rounded-md bg-red-500/10 px-3 py-2 text-xs text-red-700 dark:text-red-300">
        {state.error}
      </p>
    );
  }
  if (state.message) {
    return (
      <p className="rounded-md bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
        {state.message}
      </p>
    );
  }
  return null;
}

export function OrgUnitForm({ units }: { units: Array<{ id: string; code: string; name: string }> }) {
  const [state, action, pending] = useActionState(createOrgUnitAction, emptyState);

  return (
    <form action={action} className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
      <h3 className="text-sm font-semibold">Tambah Unit Organisasi</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="code" required placeholder="Kode (mis. FMIKOM)" className="rounded-md border px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
        <input name="name" required placeholder="Nama Unit" className="rounded-md border px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
        <select name="unitType" className="rounded-md border px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950">
          <option value="FAKULTAS">FAKULTAS</option>
          <option value="PRODI">PRODI</option>
          <option value="BIRO">BIRO</option>
          <option value="LEMBAGA">LEMBAGA</option>
          <option value="UNIT">UNIT</option>
          <option value="UNIVERSITAS">UNIVERSITAS</option>
        </select>
        <select name="parentId" className="rounded-md border px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950">
          <option value="">-- Induk (Opsional) --</option>
          {units.map((u) => (
            <option key={u.id} value={u.id}>
              {u.code} - {u.name}
            </option>
          ))}
        </select>
      </div>
      <StatusBanner state={state} />
      <button disabled={pending} className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-60">
        {pending ? "Menyimpan..." : "Simpan Unit"}
      </button>
    </form>
  );
}

export function LocationForm({ units }: { units: Array<{ id: string; code: string; name: string }> }) {
  const [state, action, pending] = useActionState(createLocationAction, emptyState);

  return (
    <form action={action} className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
      <h3 className="text-sm font-semibold">Tambah Lokasi</h3>
      <div className="grid gap-3 sm:grid-cols-3">
        <input name="code" required placeholder="Kode (mis. K1-GDA-R101)" className="rounded-md border px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
        <input name="name" required placeholder="Nama Ruang/Lokasi" className="rounded-md border px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
        <input name="campus" required placeholder="Kampus" defaultValue="Kampus Utama Kesugihan" className="rounded-md border px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
        <input name="building" placeholder="Gedung" className="rounded-md border px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
        <input name="floor" placeholder="Lantai" className="rounded-md border px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
        <input name="room" placeholder="Ruang" className="rounded-md border px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
        <select name="locationType" className="rounded-md border px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950">
          <option value="ROOM">ROOM</option>
          <option value="WAREHOUSE">WAREHOUSE</option>
          <option value="BUILDING">BUILDING</option>
          <option value="FLOOR">FLOOR</option>
          <option value="CAMPUS">CAMPUS</option>
        </select>
        <select name="orgUnitId" className="rounded-md border px-3 py-1.5 text-sm sm:col-span-2 dark:border-zinc-700 dark:bg-zinc-950">
          <option value="">-- Unit Pemilik (Opsional) --</option>
          {units.map((u) => (
            <option key={u.id} value={u.id}>
              {u.code} - {u.name}
            </option>
          ))}
        </select>
      </div>
      <StatusBanner state={state} />
      <button disabled={pending} className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-60">
        {pending ? "Menyimpan..." : "Simpan Lokasi"}
      </button>
    </form>
  );
}

export function CategoryForm() {
  const [state, action, pending] = useActionState(createCategoryAction, emptyState);

  return (
    <form action={action} className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
      <h3 className="text-sm font-semibold">Tambah Kategori Aset</h3>
      <div className="grid gap-3 sm:grid-cols-4">
        <input name="code" required placeholder="Kode (mis. ELK)" className="rounded-md border px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
        <input name="name" required placeholder="Nama Kategori" className="rounded-md border px-3 py-1.5 text-sm sm:col-span-2 dark:border-zinc-700 dark:bg-zinc-950" />
        <input name="defaultUsefulLifeMonths" type="number" min={1} placeholder="Masa Manfaat (bln)" className="rounded-md border px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
      </div>
      <label className="flex items-center gap-2 text-xs">
        <input name="isCapitalizable" type="checkbox" defaultChecked />
        Dapat dikapitalisasi sebagai aset tetap
      </label>
      <StatusBanner state={state} />
      <button disabled={pending} className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-60">
        {pending ? "Menyimpan..." : "Simpan Kategori"}
      </button>
    </form>
  );
}

export function VendorForm() {
  const [state, action, pending] = useActionState(createVendorAction, emptyState);

  return (
    <form action={action} className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
      <h3 className="text-sm font-semibold">Tambah Vendor</h3>
      <div className="grid gap-3 sm:grid-cols-3">
        <input name="code" required placeholder="Kode Vendor" className="rounded-md border px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
        <input name="name" required placeholder="Nama Perusahaan/Vendor" className="rounded-md border px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
        <input name="phone" placeholder="Telepon" className="rounded-md border px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
      </div>
      <StatusBanner state={state} />
      <button disabled={pending} className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-60">
        {pending ? "Menyimpan..." : "Simpan Vendor"}
      </button>
    </form>
  );
}

export function FundingSourceForm() {
  const [state, action, pending] = useActionState(createFundingSourceAction, emptyState);

  return (
    <form action={action} className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
      <h3 className="text-sm font-semibold">Tambah Sumber Dana</h3>
      <div className="grid gap-3 sm:grid-cols-3">
        <input name="code" required placeholder="Kode (mis. APBU-2026)" className="rounded-md border px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
        <input name="name" required placeholder="Nama Sumber Dana" className="rounded-md border px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
        <input name="fiscalYear" type="number" placeholder="Tahun Anggaran" defaultValue={2026} className="rounded-md border px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
      </div>
      <StatusBanner state={state} />
      <button disabled={pending} className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-60">
        {pending ? "Menyimpan..." : "Simpan Sumber Dana"}
      </button>
    </form>
  );
}
