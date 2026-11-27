import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { ImportClient } from "@/components/import-client";
import { getAuthenticatedContext } from "@/lib/auth-session";
import { hasActionPermission } from "@/lib/rbac";

async function ImportContent() {
  const ctx = await getAuthenticatedContext();
  if (!ctx) redirect("/login");
  if (!hasActionPermission(ctx.roles, "asset:register")) redirect("/assets");

  return (
    <AppShell ctx={ctx}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Impor &amp; Migrasi Data Lama</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Validasi *staging* dengan pelestarian <code>legacy_code</code>, deteksi duplikat
            idempoten, karantina exception, dan rekonsiliasi 100% jumlah baris.
          </p>
        </div>

        <ImportClient />
      </div>
    </AppShell>
  );
}

export default function ImportPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-zinc-500">Memuat modul impor...</div>}>
      <ImportContent />
    </Suspense>
  );
}
