import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { AttachmentUploader } from "@/components/attachment-uploader";
import { PrintQrButton } from "@/components/print-qr-button";
import { getAuthenticatedContext } from "@/lib/auth-session";
import { hasActionPermission } from "@/lib/rbac";
import { getAssetDetail } from "@/modules/assets/service";

async function AssetDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const ctx = await getAuthenticatedContext();
  if (!ctx) redirect("/login");

  const { id } = await params;
  const detail = await getAssetDetail(ctx, id);
  if (!detail) notFound();

  const { asset, qrSvg, category, unit, location, assignments, transactions, attachments, canReadFinancial } =
    detail;
  const canUpload = hasActionPermission(ctx.roles, "asset:register");

  return (
    <AppShell ctx={ctx}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="space-y-2">
            <Link href="/assets" className="text-xs text-emerald-600 hover:underline print:hidden">
              &larr; Kembali ke Register Aset
            </Link>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-zinc-100 px-2 py-0.5 font-mono text-xs font-bold dark:bg-zinc-800">
                {asset.assetCode}
              </span>
              <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                {asset.assetStatus}
              </span>
              <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs dark:bg-zinc-800">
                {asset.conditionCode}
              </span>
            </div>
            <h1 className="text-2xl font-bold">{asset.assetName}</h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Kategori: {category?.name ?? "-"} · Unit: {unit?.name ?? "-"} · Lokasi:{" "}
              {location?.name ?? "Belum ditempatkan"}
            </p>
          </div>

          <div className="flex flex-col items-center gap-2 rounded-lg border border-zinc-200 bg-white p-3 text-center dark:border-zinc-700">
            <div
              className="h-32 w-32 bg-white p-1"
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />
            <p className="font-mono text-[11px] font-semibold text-zinc-800">
              {asset.barcodeValue}
            </p>
            <PrintQrButton />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="font-semibold">Ringkasan Identitas &amp; Perolehan</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-zinc-500">Merek / Model</dt>
                <dd>{[asset.brand, asset.model].filter(Boolean).join(" / ") || "-"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">Nomor Seri</dt>
                <dd className="font-mono text-xs">{asset.serialNumber ?? "-"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">Legacy Code</dt>
                <dd className="font-mono text-xs">{asset.legacyCode ?? "-"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">Tanggal &amp; Metode Perolehan</dt>
                <dd>
                  {asset.acquisitionDate} ({asset.acquisitionMethod})
                </dd>
              </div>
              {canReadFinancial && (
                <div className="flex justify-between">
                  <dt className="text-zinc-500">Nilai Perolehan</dt>
                  <dd className="font-semibold">
                    Rp {Number(asset.acquisitionCost ?? 0).toLocaleString("id-ID")}
                  </dd>
                </div>
              )}
              <div className="pt-2">
                <dt className="text-zinc-500">Spesifikasi</dt>
                <dd className="mt-1 text-xs text-zinc-700 dark:text-zinc-300">
                  {asset.specification || "-"}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="font-semibold">Riwayat Penempatan &amp; Transaksi</h2>
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <p className="font-semibold text-zinc-500 uppercase">Assignment ({assignments.length})</p>
                {assignments.length === 0 ? (
                  <p className="mt-1 text-zinc-500">Belum ada histori penempatan.</p>
                ) : (
                  <ul className="mt-1 space-y-1">
                    {assignments.map((a) => (
                      <li key={a.assignmentId} className="rounded border border-zinc-100 p-2 dark:border-zinc-800">
                        Unit: {a.unitId} · Status: {a.endAt ? "Selesai" : "Aktif"}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <p className="font-semibold text-zinc-500 uppercase">Transaksi ({transactions.length})</p>
                <ul className="mt-1 space-y-1">
                  {transactions.map((t) => (
                    <li key={t.transactionId} className="rounded border border-zinc-100 p-2 dark:border-zinc-800">
                      <span className="font-mono font-semibold">{t.transactionNo}</span> ·{" "}
                      {t.transactionType} ({t.approvalStatus}) — {t.reason}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>

        <section className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 print:hidden dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="font-semibold">Dokumen &amp; Lampiran Privat ({attachments.length})</h2>
          {canUpload && <AttachmentUploader assetId={asset.assetId} />}
          {attachments.length === 0 ? (
            <p className="text-sm text-zinc-500">Belum ada dokumen lampiran.</p>
          ) : (
            <ul className="divide-y divide-zinc-200 text-sm dark:divide-zinc-800">
              {attachments.map((file) => (
                <li key={file.attachmentId} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <div>
                    <p className="font-medium">
                      [{file.documentType}] {file.fileName}
                    </p>
                    <p className="font-mono text-[11px] text-zinc-500">
                      {(file.fileSize / 1024).toFixed(1)} KB · SHA256: {file.sha256Checksum.slice(0, 16)}...
                    </p>
                  </div>
                  <a
                    href={`/api/attachments/${file.attachmentId}`}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md border border-zinc-300 px-3 py-1 text-xs font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                  >
                    Unduh / Lihat
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}

export default function AssetDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-zinc-500">Memuat detail aset...</div>}>
      <AssetDetailContent params={params} />
    </Suspense>
  );
}
