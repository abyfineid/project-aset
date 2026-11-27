import Link from "next/link";
import type { AuthenticatedContext } from "@/lib/auth-session";
import { hasActionPermission } from "@/lib/rbac";
import { SignOutButton } from "./sign-out-button";

export function AppShell({
  ctx,
  children,
}: {
  ctx: AuthenticatedContext;
  children: React.ReactNode;
}) {
  const canRegister = hasActionPermission(ctx.roles, "asset:register");
  const canReadMaster = hasActionPermission(ctx.roles, "master:read");
  const canManageMaster = hasActionPermission(ctx.roles, "master:manage");

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-zinc-200 bg-white print:hidden dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-3">
          <div className="flex flex-wrap items-center gap-5">
            <Link
              href="/dashboard"
              className="font-bold tracking-tight text-emerald-600 dark:text-emerald-400"
            >
              SIM Aset UNUGHA
            </Link>
            <nav className="flex flex-wrap items-center gap-4 text-sm font-medium text-zinc-700 dark:text-zinc-300">
              <Link href="/dashboard" className="hover:text-emerald-600 dark:hover:text-emerald-400">
                Dashboard
              </Link>
              <Link href="/assets" className="hover:text-emerald-600 dark:hover:text-emerald-400">
                Register
              </Link>
              {canRegister && (
                <Link href="/assets/new" className="hover:text-emerald-600 dark:hover:text-emerald-400">
                  + Registrasi
                </Link>
              )}
              {canRegister && (
                <Link href="/import" className="hover:text-emerald-600 dark:hover:text-emerald-400">
                  Impor
                </Link>
              )}
              <Link href="/transactions" className="hover:text-emerald-600 dark:hover:text-emerald-400">
                Transaksi
              </Link>
              <Link href="/maintenance" className="hover:text-emerald-600 dark:hover:text-emerald-400">
                Pemeliharaan
              </Link>
              <Link href="/stocktakes" className="hover:text-emerald-600 dark:hover:text-emerald-400">
                Stock Opname
              </Link>
              <Link href="/reports" className="hover:text-emerald-600 dark:hover:text-emerald-400">
                Laporan &amp; Audit
              </Link>
              {canReadMaster && (
                <Link href="/master" className="hover:text-emerald-600 dark:hover:text-emerald-400">
                  Master
                </Link>
              )}
              {canManageMaster && (
                <Link href="/admin/users" className="hover:text-emerald-600 dark:hover:text-emerald-400">
                  Pengguna
                </Link>
              )}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right text-xs">
              <p className="font-semibold text-zinc-900 dark:text-zinc-100">{ctx.name}</p>
              <p className="text-zinc-500 dark:text-zinc-400">
                {ctx.roles.map((r) => r.role).join(", ") || "Tanpa Role"}
              </p>
            </div>
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">{children}</main>
    </div>
  );
}
