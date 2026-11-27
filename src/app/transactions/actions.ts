"use server";

import { revalidatePath } from "next/cache";
import { getAuthenticatedContext } from "@/lib/auth-session";
import {
  decideTransaction,
  proposeDisposal,
  proposeLoan,
  proposeTransfer,
  returnLoan,
} from "@/modules/transactions/service";

export interface TxActionState {
  ok?: boolean;
  message?: string;
  error?: string;
}

async function runTxAction(
  fn: (ctx: NonNullable<Awaited<ReturnType<typeof getAuthenticatedContext>>>) => Promise<unknown>,
  message: string,
): Promise<TxActionState> {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return { error: "Sesi berakhir. Silakan masuk kembali." };

  try {
    await fn(ctx);
    revalidatePath("/transactions");
    revalidatePath("/assets");
    revalidatePath("/dashboard");
    return { ok: true, message };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Gagal memproses transaksi." };
  }
}

export async function proposeTransferAction(
  _prev: TxActionState,
  formData: FormData,
): Promise<TxActionState> {
  return runTxAction(
    (ctx) =>
      proposeTransfer(ctx, {
        assetId: formData.get("assetId"),
        toUnitId: formData.get("toUnitId"),
        toLocationId: formData.get("toLocationId"),
        toCustodianId: formData.get("toCustodianId"),
        effectiveDate: formData.get("effectiveDate"),
        reason: formData.get("reason"),
      }),
    "Pengajuan mutasi aset tercatat dan menunggu persetujuan.",
  );
}

export async function proposeLoanAction(
  _prev: TxActionState,
  formData: FormData,
): Promise<TxActionState> {
  return runTxAction(
    (ctx) =>
      proposeLoan(ctx, {
        assetId: formData.get("assetId"),
        toUnitId: formData.get("toUnitId"),
        toLocationId: formData.get("toLocationId"),
        dueDate: formData.get("dueDate"),
        reason: formData.get("reason"),
      }),
    "Pengajuan peminjaman aset tercatat dan menunggu persetujuan.",
  );
}

export async function proposeDisposalAction(
  _prev: TxActionState,
  formData: FormData,
): Promise<TxActionState> {
  return runTxAction(
    (ctx) =>
      proposeDisposal(ctx, {
        assetId: formData.get("assetId"),
        effectiveDate: formData.get("effectiveDate"),
        disposalCategory: formData.get("disposalCategory"),
        reason: formData.get("reason"),
      }),
    "Usulan penghapusan aset tercatat dan menunggu persetujuan.",
  );
}

export async function decideTransactionAction(formData: FormData): Promise<void> {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return;

  await decideTransaction(ctx, {
    transactionId: formData.get("transactionId"),
    decision: formData.get("decision"),
    notes: formData.get("notes") || "",
  });

  revalidatePath("/transactions");
  revalidatePath("/assets");
  revalidatePath("/dashboard");
}

export async function returnLoanAction(formData: FormData): Promise<void> {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return;

  await returnLoan(ctx, {
    transactionId: formData.get("transactionId"),
    returnCondition: formData.get("returnCondition") || "BAIK",
    notes: formData.get("notes") || "",
  });

  revalidatePath("/transactions");
  revalidatePath("/assets");
  revalidatePath("/dashboard");
}
