import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { PrintQrButton } from "@/components/print-qr-button";
import { getAuthenticatedContext } from "@/lib/auth-session";
import { getTransactionDetail } from "@/modules/transactions/service";

async function BeritaAcaraContent({ params }: { params: Promise<{ id: string }> }) {
  const ctx = await getAuthenticatedContext();
  if (!ctx) redirect("/login");

  const { id } = await params;
  const detail = await getTransactionDetail(ctx, id);
  if (!detail) notFound();

  const { transaction, asset, fromUnit, toUnit, fromLocation, toLocation } = detail;
  const txDate = transaction.effectiveDate ?? transaction.transactionDate.toISOString().slice(0, 10);

  return (
    <AppShell ctx={ctx}>
      <div className="mx-auto max-w-3xl space-y-6 rounded-xl border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-start justify-between border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <div>
            <p className="text-xs font-semibold uppercase text-zinc-500">
              Universitas Nahdlatul Ulama Al Ghazali (UNUGHA) Cilacap
            </p>
            <h1 className="mt-1 text-xl font-bold">
              Berita Acara {transaction.transactionType} Aset
            </h1>
            <p className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
              Nomor Transaksi: {transaction.transactionNo} · Status: {transaction.approvalStatus}
            </p>
          </div>
          <PrintQrButton />
        </div>

        <p className="text-sm">
          Pada tanggal <strong>{txDate}</strong>, telah dicatat transaksi{" "}
          <strong>{transaction.transactionType}</strong> aset dengan rincian sebagai berikut:
        </p>

        <table className="w-full border-collapse border border-zinc-300 text-sm dark:border-zinc-700">
          <thead className="bg-zinc-50 text-xs uppercase dark:bg-zinc-950">
            <tr>
              <th className="border border-zinc-300 px-3 py-2 text-left dark:border-zinc-700">Kode Aset</th>
              <th className="border border-zinc-300 px-3 py-2 text-left dark:border-zinc-700">Nama Aset</th>
              <th className="border border-zinc-300 px-3 py-2 text-left dark:border-zinc-700">Asal</th>
              <th className="border border-zinc-300 px-3 py-2 text-left dark:border-zinc-700">Tujuan</th>
              <th className="border border-zinc-300 px-3 py-2 text-left dark:border-zinc-700">Kondisi</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-zinc-300 px-3 py-2 font-mono text-xs dark:border-zinc-700">
                {asset.assetCode}
              </td>
              <td className="border border-zinc-300 px-3 py-2 dark:border-zinc-700">
                {asset.assetName}
              </td>
              <td className="border border-zinc-300 px-3 py-2 text-xs dark:border-zinc-700">
                {[fromUnit?.name, fromLocation?.name].filter(Boolean).join(" / ") || "-"}
              </td>
              <td className="border border-zinc-300 px-3 py-2 text-xs dark:border-zinc-700">
                {[toUnit?.name, toLocation?.name].filter(Boolean).join(" / ") || "-"}
              </td>
              <td className="border border-zinc-300 px-3 py-2 text-xs dark:border-zinc-700">
                {asset.conditionCode}
              </td>
            </tr>
          </tbody>
        </table>

        <div className="space-y-1 text-sm">
          <p>
            <strong>Alasan:</strong> {transaction.reason}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-6 pt-10 text-center text-xs">
          <div>
            <p className="font-semibold">Diserahkan oleh</p>
            <div className="mt-14 border-t border-zinc-400 pt-1">Nama / Unit</div>
          </div>
          <div>
            <p className="font-semibold">Diterima oleh</p>
            <div className="mt-14 border-t border-zinc-400 pt-1">Nama / Unit</div>
          </div>
          <div>
            <p className="font-semibold">Diketahui / Disetujui</p>
            <div className="mt-14 border-t border-zinc-400 pt-1">Pejabat Berwenang</div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

export default function BeritaAcaraPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-zinc-500">Memuat berita acara...</div>}>
      <BeritaAcaraContent params={params} />
    </Suspense>
  );
}
