import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { AssetRegisterForm } from "@/components/asset-register-form";
import { getAuthenticatedContext } from "@/lib/auth-session";
import { hasActionPermission } from "@/lib/rbac";
import { listMasterData } from "@/modules/master/service";

async function NewAssetContent() {
  const ctx = await getAuthenticatedContext();
  if (!ctx) redirect("/login");
  if (!hasActionPermission(ctx.roles, "asset:register")) redirect("/assets");

  const masters = await listMasterData(ctx);

  return (
    <AppShell ctx={ctx}>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Registrasi Aset Baru</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Kode aset unik (format UGH-[KATEGORI]-[TAHUN]-[URUT]) dan QR code dibuat otomatis
            oleh sistem secara atomik.
          </p>
        </div>

        <AssetRegisterForm
          categories={masters.categories}
          units={masters.units}
          locations={masters.locs}
          vendors={masters.vendors}
          fundingSources={masters.fundingSources}
        />
      </div>
    </AppShell>
  );
}

export default function NewAssetPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-zinc-500">Memuat form registrasi...</div>}>
      <NewAssetContent />
    </Suspense>
  );
}
