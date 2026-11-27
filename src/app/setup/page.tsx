import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { hasActiveSystemAdmin } from "@/modules/setup/service";
import { SetupForm } from "./setup-form";

async function SetupGate() {
  await connection();
  const initialized = await hasActiveSystemAdmin();
  if (initialized) {
    redirect("/login");
  }

  return (
    <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <span className="inline-flex rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
        Bootstrap Satu Kali
      </span>
      <h1 className="mt-3 text-xl font-bold">Inisialisasi Admin Sistem</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Halaman ini hanya aktif sebelum Admin Sistem pertama dibuat. Setelah admin
        terdaftar, endpoint setup terkunci otomatis.
      </p>
      <SetupForm />
    </div>
  );
}

export default function SetupPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <Suspense fallback={<p className="text-sm text-zinc-500">Memeriksa status setup...</p>}>
        <SetupGate />
      </Suspense>
    </main>
  );
}
