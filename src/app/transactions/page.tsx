import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import {
  decideTransactionAction,
  returnLoanAction,
} from "@/app/transactions/actions";
import { AppShell } from "@/components/app-shell";
import {
  DisposalForm,
  LoanForm,
  TransferForm,
} from "@/components/transaction-forms";
import { getAuthenticatedContext } from "@/lib/auth-session";
import { canApproveTransaction, hasActionPermission } from "@/lib/rbac";
import { listAssets } from "@/modules/assets/service";
import { listMasterData } from "@/modules/master/service";
import { listTransactions } from "@/modules/transactions/service";

async function TransactionsContent() {
  const ctx = await getAuthenticatedContext();
  if (!ctx) redirect("/login");

  const [txs, assetList, masters] = await Promise.all([
    listTransactions(ctx),
    listAssets(ctx, { page: 1, pageSize: 100 }),
    listMasterData(ctx),
  ]);

  const canTransfer =
    hasActionPermission(ctx.roles, "tx:request") ||
    hasActionPermission(ctx.roles, "tx:process");
  const canLoan = hasActionPermission(ctx.roles, "loan:request");
  const canDispose = hasActionPermission(ctx.roles, "disposal:propose");

  return (
    <AppShell ctx={ctx}>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold">Transaksi Aset &amp; Persetujuan</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Mutasi, peminjaman/pengembalian, dan usulan penghapusan dengan pemisahan tugas
            (pengusul tidak dapat menyetujui pengajuannya sendiri).
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {canTransfer && (
            <TransferForm
              assets={assetList.items}
              units={masters.units}
              locations={masters.locs}
            />
          )}
          {canLoan && (
            <LoanForm
              assets={assetList.items}
              units={masters.units}
              locations={masters.locs}
            />
          )}
        </div>

        {canDispose && <DisposalForm assets={assetList.items} />}

        <section className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase dark:border-zinc-800 dark:bg-zinc-950">
              <tr>
                <th className="px-4 py-3">No. Transaksi</th>
                <th className="px-4 py-3">Tipe</th>
                <th className="px-4 py-3">Aset</th>
                <th className="px-4 py-3">Alasan &amp; Jadwal</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Tindakan</th>
              </tr>
            </thead>
            <tbody>
              {txs.map((t) => {
                const requiredAction =
                  t.transactionType === "PENGHAPUSAN" ? "disposal:approve" : "tx:approve";
                const canDecide =
                  t.approvalStatus === "PENDING" &&
                  canApproveTransaction(ctx.roles, ctx.userId, t.createdBy, requiredAction);
                const canReturn =
                  t.transactionType === "PINJAM" &&
                  t.approvalStatus === "APPROVED" &&
                  !t.returnedAt &&
                  (hasActionPermission(ctx.roles, "tx:process") ||
                    hasActionPermission(ctx.roles, "loan:request"));

                return (
                  <tr key={t.transactionId} className="border-b border-zinc-100 dark:border-zinc-800">
                    <td className="px-4 py-3 font-mono text-xs font-semibold">
                      {t.transactionNo}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium">{t.transactionType}</td>
                    <td className="px-4 py-3 text-xs">
                      <Link
                        href={`/assets/${t.assetId}`}
                        className="font-medium text-emerald-600 hover:underline dark:text-emerald-400"
                      >
                        {t.assetCode}
                      </Link>
                      <p className="text-zinc-500">{t.assetName}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p>{t.reason}</p>
                      {t.dueDate && <p className="text-zinc-500">Jatuh tempo: {t.dueDate}</p>}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold">{t.approvalStatus}</td>
                    <td className="px-4 py-3 text-xs space-y-2">
                      {canDecide && (
                        <div className="flex flex-wrap gap-1.5">
                          <form action={decideTransactionAction}>
                            <input type="hidden" name="transactionId" value={t.transactionId} />
                            <input type="hidden" name="decision" value="APPROVED" />
                            <button className="rounded bg-emerald-600 px-2.5 py-1 text-white hover:bg-emerald-700">
                              Setujui
                            </button>
                          </form>
                          <form action={decideTransactionAction}>
                            <input type="hidden" name="transactionId" value={t.transactionId} />
                            <input type="hidden" name="decision" value="REJECTED" />
                            <button className="rounded bg-red-600 px-2.5 py-1 text-white hover:bg-red-700">
                              Tolak
                            </button>
                          </form>
                        </div>
                      )}
                      {canReturn && (
                        <form action={returnLoanAction} className="flex flex-wrap items-center gap-1.5">
                          <input type="hidden" name="transactionId" value={t.transactionId} />
                          <select name="returnCondition" className="rounded border px-1.5 py-1 text-[11px] dark:border-zinc-700 dark:bg-zinc-950">
                            <option value="BAIK">BAIK</option>
                            <option value="RUSAK_RINGAN">RUSAK_RINGAN</option>
                            <option value="RUSAK_BERAT">RUSAK_BERAT</option>
                          </select>
                          <button className="rounded bg-zinc-900 px-2.5 py-1 text-white dark:bg-zinc-100 dark:text-zinc-900">
                            Kembalikan
                          </button>
                        </form>
                      )}
                      {["MUTASI", "PENGHAPUSAN"].includes(t.transactionType) && (
                        <Link
                          href={`/transactions/${t.transactionId}/berita-acara`}
                          className="inline-block text-emerald-600 hover:underline dark:text-emerald-400"
                        >
                          Berita Acara
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      </div>
    </AppShell>
  );
}

export default function TransactionsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-zinc-500">Memuat daftar transaksi...</div>}>
      <TransactionsContent />
    </Suspense>
  );
}
