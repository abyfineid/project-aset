import "server-only";
import { and, desc, eq, inArray, isNull, or, sql, type SQL } from "drizzle-orm";
import { getDb } from "@/db";
import {
  approvalSteps,
  assetAssignments,
  assets,
  assetTransactions,
  locations,
  orgUnits,
} from "@/db/schema";
import { writeAuditLog } from "@/lib/audit";
import type { AuthenticatedContext } from "@/lib/auth-session";
import { canAccessScope, canApproveTransaction, hasActionPermission } from "@/lib/rbac";
import {
  DecideTransactionSchema,
  ProposeDisposalSchema,
  ProposeLoanSchema,
  ProposeTransferSchema,
  ReturnLoanSchema,
} from "./schemas";

const OPEN_BLOCKING_STATUSES = ["DRAFT", "PENDING"];

function buildTxScopeFilter(ctx: AuthenticatedContext): SQL | undefined {
  const isGlobal = ctx.roles.some(
    (r) =>
      r.isActive &&
      !r.orgUnitId &&
      !r.locationId &&
      ["ADMIN_SISTEM", "PENGELOLA_ASET", "KEUANGAN", "PIMPINAN", "AUDITOR"].includes(r.role),
  );
  if (isGlobal) return undefined;

  const unitIds = ctx.roles.filter((r) => r.isActive && r.orgUnitId).map((r) => r.orgUnitId!);
  if (unitIds.length === 0) {
    return eq(assetTransactions.createdBy, ctx.userId);
  }
  return or(
    eq(assetTransactions.createdBy, ctx.userId),
    inArray(assetTransactions.fromUnitId, unitIds),
    inArray(assetTransactions.toUnitId, unitIds),
  );
}

async function assertNoOpenBlockingTx(
  executor: Parameters<Parameters<ReturnType<typeof getDb>["transaction"]>[0]>[0],
  assetId: string,
) {
  const [openTx] = await executor
    .select({ transactionNo: assetTransactions.transactionNo })
    .from(assetTransactions)
    .where(
      and(
        eq(assetTransactions.assetId, assetId),
        inArray(assetTransactions.approvalStatus, OPEN_BLOCKING_STATUSES),
      ),
    )
    .limit(1);

  if (openTx) {
    throw new Error(
      `Aset masih memiliki transaksi terbuka (${openTx.transactionNo}). Selesaikan atau batalkan terlebih dahulu.`,
    );
  }
}

export async function listTransactions(ctx: AuthenticatedContext) {
  const canView =
    hasActionPermission(ctx.roles, "asset:read") ||
    hasActionPermission(ctx.roles, "tx:approve");
  if (!canView) throw new Error("Forbidden");

  const db = getDb();
  const scope = buildTxScopeFilter(ctx);

  const rows = await db
    .select({
      transactionId: assetTransactions.transactionId,
      transactionNo: assetTransactions.transactionNo,
      assetId: assetTransactions.assetId,
      assetCode: assets.assetCode,
      assetName: assets.assetName,
      transactionType: assetTransactions.transactionType,
      transactionDate: assetTransactions.transactionDate,
      effectiveDate: assetTransactions.effectiveDate,
      dueDate: assetTransactions.dueDate,
      returnedAt: assetTransactions.returnedAt,
      reason: assetTransactions.reason,
      approvalStatus: assetTransactions.approvalStatus,
      fromUnitId: assetTransactions.fromUnitId,
      toUnitId: assetTransactions.toUnitId,
      fromLocationId: assetTransactions.fromLocationId,
      toLocationId: assetTransactions.toLocationId,
      createdBy: assetTransactions.createdBy,
    })
    .from(assetTransactions)
    .innerJoin(assets, eq(assetTransactions.assetId, assets.assetId))
    .where(scope)
    .orderBy(desc(assetTransactions.transactionDate))
    .limit(100);

  return rows;
}

export async function getTransactionDetail(ctx: AuthenticatedContext, transactionId: string) {
  const db = getDb();
  const [tx] = await db
    .select()
    .from(assetTransactions)
    .where(eq(assetTransactions.transactionId, transactionId))
    .limit(1);

  if (!tx) return null;

  const [asset] = await db
    .select()
    .from(assets)
    .where(eq(assets.assetId, tx.assetId))
    .limit(1);

  if (!asset) return null;

  const hasRead =
    tx.createdBy === ctx.userId ||
    canAccessScope(ctx.roles, "asset:read", {
      orgUnitId: asset.currentUnitId,
      locationId: asset.currentLocationId,
    }) ||
    hasActionPermission(ctx.roles, "tx:approve");

  if (!hasRead) throw new Error("Forbidden");

  const [fromUnit, toUnit, fromLoc, toLoc, steps] = await Promise.all([
    tx.fromUnitId
      ? db.select().from(orgUnits).where(eq(orgUnits.id, tx.fromUnitId)).limit(1)
      : Promise.resolve([]),
    tx.toUnitId
      ? db.select().from(orgUnits).where(eq(orgUnits.id, tx.toUnitId)).limit(1)
      : Promise.resolve([]),
    tx.fromLocationId
      ? db.select().from(locations).where(eq(locations.id, tx.fromLocationId)).limit(1)
      : Promise.resolve([]),
    tx.toLocationId
      ? db.select().from(locations).where(eq(locations.id, tx.toLocationId)).limit(1)
      : Promise.resolve([]),
    db
      .select()
      .from(approvalSteps)
      .where(eq(approvalSteps.transactionId, transactionId)),
  ]);

  return {
    transaction: tx,
    asset,
    fromUnit: fromUnit[0] ?? null,
    toUnit: toUnit[0] ?? null,
    fromLocation: fromLoc[0] ?? null,
    toLocation: toLoc[0] ?? null,
    approvalSteps: steps,
  };
}

export async function proposeTransfer(ctx: AuthenticatedContext, rawInput: unknown) {
  if (
    !hasActionPermission(ctx.roles, "tx:request") &&
    !hasActionPermission(ctx.roles, "tx:process")
  ) {
    throw new Error("Forbidden: Anda tidak berwenang mengajukan mutasi.");
  }

  const parsed = ProposeTransferSchema.parse(rawInput);
  const db = getDb();

  return db.transaction(async (tx) => {
    const [asset] = await tx
      .select()
      .from(assets)
      .where(eq(assets.assetId, parsed.assetId))
      .limit(1);

    if (!asset || !asset.isActive) {
      throw new Error("Aset tidak ditemukan atau sudah nonaktif.");
    }
    if (!["TERSEDIA", "DIGUNAKAN"].includes(asset.assetStatus)) {
      throw new Error(`Aset berstatus ${asset.assetStatus} tidak dapat dimutasi.`);
    }
    if (
      !canAccessScope(ctx.roles, "tx:request", {
        orgUnitId: asset.currentUnitId,
        locationId: asset.currentLocationId,
      }) &&
      !hasActionPermission(ctx.roles, "tx:process")
    ) {
      throw new Error("Forbidden: aset berada di luar lingkup unit Anda.");
    }

    await assertNoOpenBlockingTx(tx, asset.assetId);

    const txNo = `TRX-MUT-${Date.now()}-${asset.assetId.slice(0, 6).toUpperCase()}`;
    const [created] = await tx
      .insert(assetTransactions)
      .values({
        transactionNo: txNo,
        assetId: asset.assetId,
        transactionType: "MUTASI",
        effectiveDate: parsed.effectiveDate,
        fromUnitId: asset.currentUnitId,
        toUnitId: parsed.toUnitId,
        fromLocationId: asset.currentLocationId,
        toLocationId: parsed.toLocationId,
        fromCustodianId: asset.custodianUserId,
        toCustodianId: parsed.toCustodianId || null,
        reason: parsed.reason,
        approvalStatus: "PENDING",
        createdBy: ctx.userId,
      })
      .returning();

    await tx.insert(approvalSteps).values({
      transactionId: created.transactionId,
      stepOrder: 1,
      approverRole: "PIMPINAN",
      decision: "PENDING",
    });

    await writeAuditLog(
      {
        actorId: ctx.userId,
        actorRole: ctx.roles[0]?.role ?? null,
        action: "TRANSFER_PROPOSED",
        entityType: "asset_transactions",
        entityId: created.transactionId,
        afterJson: created,
        reason: parsed.reason,
      },
      tx,
    );

    return created;
  });
}

export async function proposeLoan(ctx: AuthenticatedContext, rawInput: unknown) {
  if (!hasActionPermission(ctx.roles, "loan:request")) {
    throw new Error("Forbidden: Anda tidak berwenang mengajukan peminjaman.");
  }

  const parsed = ProposeLoanSchema.parse(rawInput);
  const db = getDb();

  return db.transaction(async (tx) => {
    const [asset] = await tx
      .select()
      .from(assets)
      .where(eq(assets.assetId, parsed.assetId))
      .limit(1);

    if (!asset || !asset.isActive) {
      throw new Error("Aset tidak ditemukan atau nonaktif.");
    }
    if (asset.assetStatus !== "TERSEDIA") {
      throw new Error(`Aset berstatus ${asset.assetStatus}; hanya aset TERSEDIA yang dapat dipinjam.`);
    }

    await assertNoOpenBlockingTx(tx, asset.assetId);

    const txNo = `TRX-PJM-${Date.now()}-${asset.assetId.slice(0, 6).toUpperCase()}`;
    const [created] = await tx
      .insert(assetTransactions)
      .values({
        transactionNo: txNo,
        assetId: asset.assetId,
        transactionType: "PINJAM",
        fromUnitId: asset.currentUnitId,
        toUnitId: parsed.toUnitId || asset.currentUnitId,
        fromLocationId: asset.currentLocationId,
        toLocationId: parsed.toLocationId || asset.currentLocationId,
        fromCustodianId: asset.custodianUserId,
        toCustodianId: ctx.userId,
        dueDate: parsed.dueDate,
        reason: parsed.reason,
        approvalStatus: "PENDING",
        createdBy: ctx.userId,
      })
      .returning();

    await tx.insert(approvalSteps).values({
      transactionId: created.transactionId,
      stepOrder: 1,
      approverRole: "PIMPINAN",
      decision: "PENDING",
    });

    await writeAuditLog(
      {
        actorId: ctx.userId,
        actorRole: ctx.roles[0]?.role ?? null,
        action: "LOAN_PROPOSED",
        entityType: "asset_transactions",
        entityId: created.transactionId,
        afterJson: created,
        reason: parsed.reason,
      },
      tx,
    );

    return created;
  });
}

export async function proposeDisposal(ctx: AuthenticatedContext, rawInput: unknown) {
  if (!hasActionPermission(ctx.roles, "disposal:propose")) {
    throw new Error("Forbidden: Anda tidak berwenang mengusulkan penghapusan aset.");
  }

  const parsed = ProposeDisposalSchema.parse(rawInput);
  const db = getDb();

  return db.transaction(async (tx) => {
    const [asset] = await tx
      .select()
      .from(assets)
      .where(eq(assets.assetId, parsed.assetId))
      .limit(1);

    if (!asset || !asset.isActive || asset.assetStatus === "DIHAPUS") {
      throw new Error("Aset tidak ditemukan atau sudah dihapus.");
    }
    if (["DIPINJAM", "DALAM_PEMELIHARAAN"].includes(asset.assetStatus)) {
      throw new Error(`Aset berstatus ${asset.assetStatus} tidak dapat diusulkan hapus.`);
    }

    await assertNoOpenBlockingTx(tx, asset.assetId);

    const txNo = `TRX-HPS-${Date.now()}-${asset.assetId.slice(0, 6).toUpperCase()}`;
    const [created] = await tx
      .insert(assetTransactions)
      .values({
        transactionNo: txNo,
        assetId: asset.assetId,
        transactionType: "PENGHAPUSAN",
        effectiveDate: parsed.effectiveDate,
        fromUnitId: asset.currentUnitId,
        fromLocationId: asset.currentLocationId,
        fromCustodianId: asset.custodianUserId,
        reason: `[${parsed.disposalCategory}] ${parsed.reason}`,
        approvalStatus: "PENDING",
        payload: { disposalCategory: parsed.disposalCategory, previousStatus: asset.assetStatus },
        createdBy: ctx.userId,
      })
      .returning();

    await tx
      .update(assets)
      .set({
        assetStatus: "DIUSULKAN_HAPUS",
        rowVersion: sql`${assets.rowVersion} + 1`,
        updatedAt: new Date(),
        updatedBy: ctx.userId,
      })
      .where(and(eq(assets.assetId, asset.assetId), eq(assets.rowVersion, asset.rowVersion)));

    await tx.insert(approvalSteps).values({
      transactionId: created.transactionId,
      stepOrder: 1,
      approverRole: "PIMPINAN",
      decision: "PENDING",
    });

    await writeAuditLog(
      {
        actorId: ctx.userId,
        actorRole: ctx.roles[0]?.role ?? null,
        action: "DISPOSAL_PROPOSED",
        entityType: "assets",
        entityId: asset.assetId,
        beforeJson: { assetStatus: asset.assetStatus },
        afterJson: { assetStatus: "DIUSULKAN_HAPUS", transactionNo: txNo },
        reason: parsed.reason,
      },
      tx,
    );

    return created;
  });
}

export async function decideTransaction(ctx: AuthenticatedContext, rawInput: unknown) {
  const parsed = DecideTransactionSchema.parse(rawInput);
  const db = getDb();

  return db.transaction(async (tx) => {
    const [txRow] = await tx
      .select()
      .from(assetTransactions)
      .where(eq(assetTransactions.transactionId, parsed.transactionId))
      .limit(1);

    if (!txRow) throw new Error("Transaksi tidak ditemukan.");
    if (txRow.approvalStatus !== "PENDING") {
      throw new Error(`Transaksi berstatus ${txRow.approvalStatus} dan tidak menunggu keputusan.`);
    }

    const requiredAction =
      txRow.transactionType === "PENGHAPUSAN" ? "disposal:approve" : "tx:approve";

    if (!canApproveTransaction(ctx.roles, ctx.userId, txRow.createdBy, requiredAction)) {
      throw new Error(
        "Forbidden: Anda tidak berwenang menyetujui atau tidak memenuhi pemisahan tugas (pengusul != penyetuju).",
      );
    }

    const [asset] = await tx
      .select()
      .from(assets)
      .where(eq(assets.assetId, txRow.assetId))
      .limit(1);

    if (!asset) throw new Error("Aset terkait tidak ditemukan.");

    const now = new Date();

    await tx
      .update(approvalSteps)
      .set({
        approverUserId: ctx.userId,
        decision: parsed.decision,
        notes: parsed.notes || null,
        decidedAt: now,
      })
      .where(eq(approvalSteps.transactionId, txRow.transactionId));

    await tx
      .update(assetTransactions)
      .set({
        approvalStatus: parsed.decision,
        updatedAt: now,
      })
      .where(eq(assetTransactions.transactionId, txRow.transactionId));

    if (parsed.decision === "APPROVED") {
      if (txRow.transactionType === "MUTASI" && txRow.toUnitId && txRow.toLocationId) {
        await tx
          .update(assetAssignments)
          .set({ endAt: now })
          .where(and(eq(assetAssignments.assetId, asset.assetId), isNull(assetAssignments.endAt)));

        await tx.insert(assetAssignments).values({
          assetId: asset.assetId,
          unitId: txRow.toUnitId,
          locationId: txRow.toLocationId,
          custodianId: txRow.toCustodianId,
          transactionId: txRow.transactionId,
          isGroupException: asset.isGroupAsset,
          startAt: now,
          reason: txRow.reason,
          createdBy: ctx.userId,
        });

        await tx
          .update(assets)
          .set({
            currentUnitId: txRow.toUnitId,
            currentLocationId: txRow.toLocationId,
            custodianUserId: txRow.toCustodianId,
            assetStatus: "DIGUNAKAN",
            assignmentStartDate: txRow.effectiveDate ?? now.toISOString().slice(0, 10),
            rowVersion: sql`${assets.rowVersion} + 1`,
            updatedAt: now,
            updatedBy: ctx.userId,
          })
          .where(and(eq(assets.assetId, asset.assetId), eq(assets.rowVersion, asset.rowVersion)));
      } else if (txRow.transactionType === "PINJAM") {
        await tx
          .update(assets)
          .set({
            assetStatus: "DIPINJAM",
            rowVersion: sql`${assets.rowVersion} + 1`,
            updatedAt: now,
            updatedBy: ctx.userId,
          })
          .where(and(eq(assets.assetId, asset.assetId), eq(assets.rowVersion, asset.rowVersion)));
      } else if (txRow.transactionType === "PENGHAPUSAN") {
        await tx
          .update(assetAssignments)
          .set({ endAt: now })
          .where(and(eq(assetAssignments.assetId, asset.assetId), isNull(assetAssignments.endAt)));

        await tx
          .update(assets)
          .set({
            assetStatus: "DIHAPUS",
            isActive: false,
            rowVersion: sql`${assets.rowVersion} + 1`,
            updatedAt: now,
            updatedBy: ctx.userId,
          })
          .where(and(eq(assets.assetId, asset.assetId), eq(assets.rowVersion, asset.rowVersion)));
      }
    } else if (parsed.decision === "REJECTED" && txRow.transactionType === "PENGHAPUSAN") {
      const prevStatus =
        typeof txRow.payload?.previousStatus === "string"
          ? txRow.payload.previousStatus
          : "TERSEDIA";
      await tx
        .update(assets)
        .set({
          assetStatus: prevStatus,
          rowVersion: sql`${assets.rowVersion} + 1`,
          updatedAt: now,
          updatedBy: ctx.userId,
        })
        .where(and(eq(assets.assetId, asset.assetId), eq(assets.rowVersion, asset.rowVersion)));
    }

    await writeAuditLog(
      {
        actorId: ctx.userId,
        actorRole: "PIMPINAN",
        action: `TRANSACTION_${parsed.decision}`,
        entityType: "asset_transactions",
        entityId: txRow.transactionId,
        beforeJson: { approvalStatus: "PENDING", assetStatus: asset.assetStatus },
        afterJson: { approvalStatus: parsed.decision, transactionType: txRow.transactionType },
        reason: parsed.notes || txRow.reason,
      },
      tx,
    );

    return { transactionId: txRow.transactionId, decision: parsed.decision };
  });
}

export async function returnLoan(ctx: AuthenticatedContext, rawInput: unknown) {
  if (
    !hasActionPermission(ctx.roles, "tx:process") &&
    !hasActionPermission(ctx.roles, "loan:request")
  ) {
    throw new Error("Forbidden");
  }

  const parsed = ReturnLoanSchema.parse(rawInput);
  const db = getDb();

  return db.transaction(async (tx) => {
    const [loanTx] = await tx
      .select()
      .from(assetTransactions)
      .where(eq(assetTransactions.transactionId, parsed.transactionId))
      .limit(1);

    if (!loanTx || loanTx.transactionType !== "PINJAM") {
      throw new Error("Transaksi peminjaman tidak ditemukan.");
    }
    if (loanTx.approvalStatus !== "APPROVED" || loanTx.returnedAt) {
      throw new Error("Peminjaman belum disetujui atau sudah dikembalikan.");
    }

    const [asset] = await tx
      .select()
      .from(assets)
      .where(eq(assets.assetId, loanTx.assetId))
      .limit(1);
    if (!asset) throw new Error("Aset tidak ditemukan.");

    const now = new Date();
    const nextStatus = parsed.returnCondition === "RUSAK_BERAT" ? "RUSAK" : "TERSEDIA";

    await tx
      .update(assetTransactions)
      .set({
        returnedAt: now,
        payload: {
          ...loanTx.payload,
          returnCondition: parsed.returnCondition,
          returnNotes: parsed.notes || null,
        },
        updatedAt: now,
      })
      .where(eq(assetTransactions.transactionId, loanTx.transactionId));

    await tx
      .update(assets)
      .set({
        conditionCode: parsed.returnCondition,
        assetStatus: nextStatus,
        rowVersion: sql`${assets.rowVersion} + 1`,
        updatedAt: now,
        updatedBy: ctx.userId,
      })
      .where(and(eq(assets.assetId, asset.assetId), eq(assets.rowVersion, asset.rowVersion)));

    await writeAuditLog(
      {
        actorId: ctx.userId,
        actorRole: ctx.roles[0]?.role ?? null,
        action: "LOAN_RETURNED",
        entityType: "assets",
        entityId: asset.assetId,
        beforeJson: { assetStatus: asset.assetStatus, conditionCode: asset.conditionCode },
        afterJson: { assetStatus: nextStatus, conditionCode: parsed.returnCondition },
        reason: parsed.notes || "Pengembalian aset pinjaman",
      },
      tx,
    );

    return { transactionId: loanTx.transactionId, nextStatus };
  });
}
