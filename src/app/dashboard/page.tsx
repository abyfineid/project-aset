import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedContext } from "@/lib/auth-session";

async function DashboardContent() {
  const ctx = await getAuthenticatedContext();
  if (!ctx) {
    redirect("/login");
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h1 className="text-2xl font-bold">Dashboard Operasional SIM Aset</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Masuk sebagai <span className="font-medium text-zinc-900 dark:text-zinc-100">{ctx.name}</span> ({ctx.email})
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {ctx.roles.length === 0 ? (
            <span className="rounded-md bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-700 dark:text-amber-300">
              Belum memiliki role aktif — hubungi Admin Sistem
            </span>
          ) : (
            ctx.roles.map((r, idx) => (
              <span
                key={`${r.role}-${idx}`}
                className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300"
              >
                {r.role}
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
      <Suspense
        fallback={
          <div className="rounded-xl border border-zinc-200 bg-white p-6 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
            Memuat sesi pengguna...
          </div>
        }
      >
        <DashboardContent />
      </Suspense>
    </main>
  );
}
