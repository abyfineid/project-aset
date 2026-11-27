import "server-only";
import { and, desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { assets, maintenanceOrders, vendors } from "@/db/schema";
import { writeAuditLog } from "@/lib/audit";
import type { AuthenticatedContext } from "@/lib/auth-session";
import { canAccessScope, hasActionPermission } from "@/lib/rbac";
import {
  CompleteMaintenanceSchema,
  CreateMaintenanceOrderSchema,
  StartMaintenanceSchema,
} from "./schemas";

export async function listMaintenanceOrders(ctx: AuthenticatedContext) {
  if (!hasActionPermission(ctx.roles, "asset:read")) {
    throw new Error("Forbidden");
  }
  const db = getDb();
  const rows = await db
    .select({
      maintenanceId: maintenanceOrders.maintenanceId,
      orderNo: maintenanceOrders.orderNo,
      assetId: maintenanceOrders.assetId,
      assetCode: assets.assetCode,
      assetName: assets.assetName,
      urgency: maintenanceOrders.urgency,
      symptom: maintenanceOrders.symptom,
      diagnosis: maintenanceOrders.diagnosis,
      actionTaken: maintenanceOrders.actionTaken,
      cost: maintenanceOrders.cost,
      status: maintenanceOrders.status,
      requestedAt: maintenanceOrders.requestedAt,
      closedAt: maintenanceOrders.closedAt,
      vendorName: vendors.name,
    })
    .from(maintenanceOrders)
    .innerJoin(assets, eq(maintenanceOrders.assetId, assets.assetId))
    .leftJoin(vendors, eq(maintenanceOrders.vendorId, vendors.id))
    .orderBy(desc(maintenanceOrders.requestedAt))
    .limit(100);

  return rows;
}

export async function createMaintenanceOrder(ctx: AuthenticatedContext, rawInput: unknown) {
  if (!hasActionPermission(ctx.roles, "maintenance:request")) {
    throw new Error("Forbidden: Anda tidak berwenang membuat permintaan pemeliharaan.");
  }

  const parsed = CreateMaintenanceOrderSchema.parse(rawInput);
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
    if (
      !canAccessScope(ctx.roles, "maintenance:request", {
        orgUnitId: asset.currentUnitId,
        locationId: asset.currentLocationId,
      })
    ) {
      throw new Error("Forbidden: aset berada di luar lingkup unit Anda.");
    }

    const orderNo = `WO-${Date.now()}-${asset.assetId.slice(0, 6).toUpperCase()}`;
    const [created] = await tx
      .insert(maintenanceOrders)
      .values({
        orderNo,
        assetId: asset.assetId,
        reportedBy: ctx.userId,
        urgency: parsed.urgency,
        symptom: parsed.symptom,
        status: "OPEN",
      })
      .returning();

    await writeAuditLog(
      {
        actorId: ctx.userId,
        actorRole: ctx.roles[0]?.role ?? null,
        action: "MAINTENANCE_REQUESTED",
        entityType: "maintenance_orders",
        entityId: created.maintenanceId,
        afterJson: created,
        reason: parsed.symptom,
      },
      tx,
    );

    return created;
  });
}

export async function startMaintenanceOrder(ctx: AuthenticatedContext, rawInput: unknown) {
  if (
    !hasActionPermission(ctx.roles, "maintenance:execute") &&
    !hasActionPermission(ctx.roles, "tx:process")
  ) {
    throw new Error("Forbidden");
  }

  const parsed = StartMaintenanceSchema.parse(rawInput);
  const db = getDb();

  return db.transaction(async (tx) => {
    const [order] = await tx
      .select()
      .from(maintenanceOrders)
      .where(eq(maintenanceOrders.maintenanceId, parsed.maintenanceId))
      .limit(1);

    if (!order || order.status !== "OPEN") {
      throw new Error("Work order tidak ditemukan atau bukan berstatus OPEN.");
    }

    const [asset] = await tx
      .select()
      .from(assets)
      .where(eq(assets.assetId, order.assetId))
      .limit(1);
    if (!asset) throw new Error("Aset tidak ditemukan.");

    const now = new Date();
    await tx
      .update(maintenanceOrders)
      .set({
        status: "IN_PROGRESS",
        assignedTechnicianId: ctx.userId,
        vendorId: parsed.vendorId || null,
        startedAt: now,
        updatedAt: now,
      })
      .where(eq(maintenanceOrders.maintenanceId, order.maintenanceId));

    await tx
      .update(assets)
      .set({
        assetStatus: "DALAM_PEMELIHARAAN",
        rowVersion: sql`${assets.rowVersion} + 1`,
        updatedAt: now,
        updatedBy: ctx.userId,
      })
      .where(and(eq(assets.assetId, asset.assetId), eq(assets.rowVersion, asset.rowVersion)));

    await writeAuditLog(
      {
        actorId: ctx.userId,
        actorRole: ctx.roles[0]?.role ?? null,
        action: "MAINTENANCE_STARTED",
        entityType: "maintenance_orders",
        entityId: order.maintenanceId,
        beforeJson: { status: order.status, assetStatus: asset.assetStatus },
        afterJson: { status: "IN_PROGRESS", assetStatus: "DALAM_PEMELIHARAAN" },
      },
      tx,
    );
  });
}

export async function completeMaintenanceOrder(ctx: AuthenticatedContext, rawInput: unknown) {
  if (
    !hasActionPermission(ctx.roles, "maintenance:execute") &&
    !hasActionPermission(ctx.roles, "tx:process")
  ) {
    throw new Error("Forbidden");
  }

  const parsed = CompleteMaintenanceSchema.parse(rawInput);
  const db = getDb();

  return db.transaction(async (tx) => {
    const [order] = await tx
      .select()
      .from(maintenanceOrders)
      .where(eq(maintenanceOrders.maintenanceId, parsed.maintenanceId))
      .limit(1);

    if (!order || !["OPEN", "IN_PROGRESS"].includes(order.status)) {
      throw new Error("Work order tidak dapat diselesaikan.");
    }

    const [asset] = await tx
      .select()
      .from(assets)
      .where(eq(assets.assetId, order.assetId))
      .limit(1);
    if (!asset) throw new Error("Aset tidak ditemukan.");

    const now = new Date();
    const nextCondition = parsed.finalAssetStatus === "RUSAK" ? "RUSAK_BERAT" : "BAIK";

    await tx
      .update(maintenanceOrders)
      .set({
        status: "COMPLETED",
        diagnosis: parsed.diagnosis,
        actionTaken: parsed.actionTaken,
        replacedParts: parsed.replacedParts || null,
        cost: parsed.cost.toFixed(2),
        testResult: parsed.testResult,
        recommendation: parsed.recommendation || null,
        closedAt: now,
        updatedAt: now,
      })
      .where(eq(maintenanceOrders.maintenanceId, order.maintenanceId));

    await tx
      .update(assets)
      .set({
        assetStatus: parsed.finalAssetStatus,
        conditionCode: nextCondition,
        rowVersion: sql`${assets.rowVersion} + 1`,
        updatedAt: now,
        updatedBy: ctx.userId,
      })
      .where(and(eq(assets.assetId, asset.assetId), eq(assets.rowVersion, asset.rowVersion)));

    await writeAuditLog(
      {
        actorId: ctx.userId,
        actorRole: ctx.roles[0]?.role ?? null,
        action: "MAINTENANCE_COMPLETED",
        entityType: "maintenance_orders",
        entityId: order.maintenanceId,
        beforeJson: { status: order.status, assetStatus: asset.assetStatus },
        afterJson: {
          status: "COMPLETED",
          assetStatus: parsed.finalAssetStatus,
          cost: parsed.cost,
        },
        reason: parsed.actionTaken,
      },
      tx,
    );
  });
}
