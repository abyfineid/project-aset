import { Suspense } from "react";
import { redirect } from "next/navigation";
import { toggleUserActiveAction } from "@/app/admin/users/actions";
import { AssignRoleForm, CreateUserForm } from "@/components/admin-users-client";
import { AppShell } from "@/components/app-shell";
import { getAuthenticatedContext } from "@/lib/auth-session";
import { hasActionPermission } from "@/lib/rbac";
import { listUsersWithRoles } from "@/modules/master/service";

async function AdminUsersContent() {
  const ctx = await getAuthenticatedContext();
  if (!ctx) redirect("/login");
  if (!hasActionPermission(ctx.roles, "master:manage")) redirect("/dashboard");

  const data = await listUsersWithRoles(ctx);

  return (
    <AppShell ctx={ctx}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Administrasi Pengguna &amp; 8 Peran</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Kelola akun institusional, peran RBAC, lingkup unit/lokasi, serta status aktif.
          </p>
        </div>

        <CreateUserForm units={data.units} locations={data.locs} />
        <AssignRoleForm users={data.users} units={data.units} />

        <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase dark:border-zinc-800 dark:bg-zinc-950">
              <tr>
                <th className="px-4 py-3">Nama &amp; Email</th>
                <th className="px-4 py-3">Peran &amp; Scope</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.users.map((u) => {
                const userRoles = data.assignments.filter((a) => a.userId === u.id && a.isActive);
                return (
                  <tr key={u.id} className="border-b border-zinc-100 dark:border-zinc-800">
                    <td className="px-4 py-3">
                      <p className="font-medium">{u.name}</p>
                      <p className="text-xs text-zinc-500">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {userRoles.length === 0
                        ? "-"
                        : userRoles.map((r) => r.role).join(", ")}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {u.isActive ? "Aktif" : "Nonaktif"}
                    </td>
                    <td className="px-4 py-3">
                      {u.id !== ctx.userId && (
                        <form action={toggleUserActiveAction}>
                          <input type="hidden" name="userId" value={u.id} />
                          <input type="hidden" name="nextActive" value={String(!u.isActive)} />
                          <button className="rounded border border-zinc-300 px-2.5 py-1 text-xs hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800">
                            {u.isActive ? "Nonaktifkan" : "Aktifkan"}
                          </button>
                        </form>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-zinc-500">Memuat daftar pengguna...</div>}>
      <AdminUsersContent />
    </Suspense>
  );
}
