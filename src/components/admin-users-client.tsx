"use client";

import { useActionState } from "react";
import {
  assignRoleAction,
  createUserAction,
  type AdminActionState,
} from "@/app/admin/users/actions";
import { SYSTEM_ROLES } from "@/db/schema/auth";

const emptyState: AdminActionState = {};

export function CreateUserForm({
  units,
  locations,
}: {
  units: Array<{ id: string; code: string; name: string }>;
  locations: Array<{ id: string; code: string; name: string }>;
}) {
  const [state, action, pending] = useActionState(createUserAction, emptyState);

  return (
    <form
      action={action}
      className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <h2 className="font-semibold">Tambah Pengguna &amp; Tetapkan Peran</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        <input name="name" required placeholder="Nama Lengkap" className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
        <input name="email" type="email" required placeholder="Email" className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
        <input name="password" type="password" required minLength={8} placeholder="Password (min. 8)" className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
        <select name="role" className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950">
          {SYSTEM_ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        <select name="orgUnitId" className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950">
          <option value="">-- Scope Unit (Global bila kosong) --</option>
          {units.map((u) => (
            <option key={u.id} value={u.id}>
              {u.code} - {u.name}
            </option>
          ))}
        </select>
        <select name="locationId" className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950">
          <option value="">-- Scope Lokasi (Opsional) --</option>
          {locations.map((l) => (
            <option key={l.id} value={l.id}>
              {l.code} - {l.name}
            </option>
          ))}
        </select>
      </div>
      {state.error && <p className="text-xs text-red-600">{state.error}</p>}
      {state.message && <p className="text-xs text-emerald-600">{state.message}</p>}
      <button
        disabled={pending}
        className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
      >
        {pending ? "Membuat Akun..." : "Buat Pengguna"}
      </button>
    </form>
  );
}

export function AssignRoleForm({
  users,
  units,
}: {
  users: Array<{ id: string; name: string; email: string }>;
  units: Array<{ id: string; code: string; name: string }>;
}) {
  const [state, action, pending] = useActionState(assignRoleAction, emptyState);

  return (
    <form
      action={action}
      className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <h2 className="font-semibold">Tambah Peran ke Pengguna Terdaftar</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        <select name="userId" required className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950">
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name} ({u.email})
            </option>
          ))}
        </select>
        <select name="role" className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950">
          {SYSTEM_ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        <select name="orgUnitId" className="rounded-md border px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950">
          <option value="">-- Scope Unit (Opsional) --</option>
          {units.map((u) => (
            <option key={u.id} value={u.id}>
              {u.code} - {u.name}
            </option>
          ))}
        </select>
      </div>
      {state.error && <p className="text-xs text-red-600">{state.error}</p>}
      {state.message && <p className="text-xs text-emerald-600">{state.message}</p>}
      <button
        disabled={pending}
        className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
      >
        {pending ? "Menetapkan..." : "Tambahkan Peran"}
      </button>
    </form>
  );
}
