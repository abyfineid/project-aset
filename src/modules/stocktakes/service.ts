import "server-only";
import { and, desc, eq, inArray, sql, type SQL } from "drizzle-orm";
import { getDb } from "@/db";
import { assets, locations, orgUnits, stocktakeItems, stocktakes } from "@/db/schema";
import { writeAuditLog } from "@/lib/audit";
import type { AuthenticatedContext } from "@/lib/auth-session";
import { hasActionPermission } from "@/lib/rbac";
import { CreateStocktakeSchema, RecordStocktakeScanSchema } from "./schemas";
import { classifyStocktakeResult } from "./classify";

export async function listStocktakes(ctx: AuthenticatedContext) {
  if (!hasActionPermission(ctx.roles, "asset:read")) {
    throw new Error("Forbidden");
  }
  const db = getDb();
  return db
    .select({
      stocktakeId: stocktakes.stocktakeId,
      sessionCode: stocktakes.sessionCode,
      title: stocktakes.title,
      periodStart: stocktakes.periodStart,
      periodEnd: stocktakes.periodEnd,
      status: stocktakes.status,
      unitName: orgUnits.name,
      locationName: locations.name,
      createdAt: stocktakes.createdAt,
      closedAt: stocktakes.closedAt,
    })
    .from(stocktakes)
    .leftJoin(orgUnits, eq(stocktakes.scopeUnitId, orgUnits.id))
    .leftJoin(locations, eq(stocktakes.scopeLocationId, locations.id))
    .orderBy(desc(stocktakes.createdAt))
    .limit(50);
}

export async function createStocktakeSession(ctx: AuthenticatedContext, rawInput: unknown) {
  if (!hasActionPermission(ctx.roles, "stocktake:manage")) {
    throw new Error("Forbidden: hanya Pengelola Aset yang dapat membuat sesi opname.");
  }
  const parsed = CreateStocktakeSchema.parse(rawInput);
  const db = getDb();

  return db.transaction(async (tx) => {
    const sessionCode = `OPN-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const [created] = await tx
      .insert(stocktakes)
      .values({
        sessionCode,
        title: parsed.title,
        periodStart: parsed.periodStart,
        periodEnd: parsed.periodEnd,
        scopeUnitId: parsed.scopeUnitId || null,
        scopeLocationId: parsed.scopeLocationId || null,
        status: "OPEN",
        createdBy: ctx.userId,
      })
      .returning();

    await writeAuditLog(
      {
        actorId: ctx.userId,
        actorRole: ctx.roles[0]?.role ?? null,
        action: "STOCKTAKE_CREATED",
        entityType: "stocktakes",
        entityId: created.stocktakeId,
        afterJson: created,
      },
      tx,
    );

    return created;
  });
}

export async function getStocktakeDetail(ctx: AuthenticatedContext, stocktakeId: string) {
  if (!hasActionPermission(ctx.roles, "asset:read")) {
    throw new Error("Forbidden");
  }
  const db = getDb();
  const [session] = await db
    .select()
    .from(stocktakes)
    .where(eq(stocktakes.stocktakeId, stocktakeId))
    .limit(1);

  if (!session) return null;

  const scopeConditions: SQL[] = [eq(assets.isActive, true)];
  if (session.scopeUnitId) scopeConditions.push(eq(assets.currentUnitId, session.scopeUnitId));
  if (session.scopeLocationId) scopeConditions.push(eq(assets.currentLocationId, session.scopeLocationId));

  const [expectedAssets, items] = await Promise.all([
    db
      .select({
        assetId: assets.assetId,
        assetCode: assets.assetCode,
        assetName: assets.assetName,
        currentLocationId: assets.currentLocationId,
      })
      .from(assets)
      .where(and(...scopeConditions)),
    db
      .select({
        itemId: stocktakeItems.itemId,
        assetId: stocktakeItems.assetId,
        scannedCode: stocktakeItems.scannedCode,
        observedCondition: stocktakeItems.observedCondition,
        resultCode: stocktakeItems.resultCode,
        notes: stocktakeItems.notes,
        checkedAt: stocktakeItems.checkedAt,
        assetName: assets.assetName,
      })
      .from(stocktakeItems)
      .leftJoin(assets, eq(stocktakeItems.assetId, assets.assetId))
      .where(eq(stocktakeItems.stocktakeId, stocktakeId))
      .orderBy(desc(stocktakeItems.checkedAt)),
  ]);

  return { session, expectedAssets, items };
}

export async function recordStocktakeScan(ctx: AuthenticatedContext, rawInput: unknown) {
  if (!hasActionPermission(ctx.roles, "stocktake:verify")) {
    throw new Error("Forbidden: Anda tidak berwenang mencatat hasil opname.");
  }

  const parsed = RecordStocktakeScanSchema.parse(rawInput);
  const db = getDb();

  return db.transaction(async (tx) => {
    const [session] = await tx
      .select()
      .from(stocktakes)
      .where(eq(stocktakes.stocktakeId, parsed.stocktakeId))
      .limit(1);

    if (!session || session.status !== "OPEN") {
      throw new Error("Sesi opname tidak ditemukan atau sudah ditutup.");
    }

    const [asset] = await tx
      .select()
      .from(assets)
      .where(eq(assets.assetCode, parsed.scannedCode.trim().toUpperCase()))
      .limit(1);

    const observedLoc = parsed.observedLocationId || null;
    const resultCode = classifyStocktakeResult({
      assetFound: Boolean(asset),
      expectedLocationId: asset?.currentLocationId ?? null,
      observedLocationId: observedLoc,
      expectedCondition: asset?.conditionCode ?? "BAIK",
      observedCondition: parsed.observedCondition,
    });

    if (asset) {
      const [existing] = await tx
        .select({ itemId: stocktakeItems.itemId })
        .from(stocktakeItems)
        .where(
          and(
            eq(stocktakeItems.stocktakeId, session.stocktakeId),
            eq(stocktakeItems.assetId, asset.assetId),
          ),
        )
        .limit(1);

      if (existing) {
        const [updated] = await tx
          .update(stocktakeItems)
          .set({
            observedLocationId: observedLoc,
            observedCondition: parsed.observedCondition,
            resultCode,
            notes: parsed.notes || null,
            checkedBy: ctx.userId,
            checkedAt: new Date(),
          })
          .where(eq(stocktakeItems.itemId, existing.itemId))
          .returning();
        return updated;
      }
    }

    const [inserted] = await tx
      .insert(stocktakeItems)
      .values({
        stocktakeId: session.stocktakeId,
        assetId: asset?.assetId ?? null,
        scannedCode: parsed.scannedCode.trim().toUpperCase(),
        expectedUnitId: asset?.currentUnitId ?? null,
        expectedLocationId: asset?.currentLocationId ?? null,
        observedLocationId: observedLoc,
        observedCondition: parsed.observedCondition,
        observedStatus: asset?.assetStatus ?? null,
        resultCode,
        notes: parsed.notes || null,
        checkedBy: ctx.userId,
      })
      .returning();

    return inserted;
  });
}

export async function closeStocktakeSession(ctx: AuthenticatedContext, stocktakeId: string) {
  if (!hasActionPermission(ctx.roles, "stocktake:manage")) {
    throw new Error("Forbidden");
  }
  const db = getDb();

  return db.transaction(async (tx) => {
    const [session] = await tx
      .select()
      .from(stocktakes)
      .where(eq(stocktakes.stocktakeId, stocktakeId))
      .limit(1);

    if (!session || session.status !== "OPEN") {
      throw new Error("Sesi opname tidak aktif.");
    }

    const scopeConditions: SQL[] = [eq(assets.isActive, true)];
    if (session.scopeUnitId) scopeConditions.push(eq(assets.currentUnitId, session.scopeUnitId));
    if (session.scopeLocationId) scopeConditions.push(eq(assets.currentLocationId, session.scopeLocationId));

    const [expectedAssets, scannedItems] = await Promise.all([
      tx.select().from(assets).where(and(...scopeConditions)),
      tx
        .select({ assetId: stocktakeItems.assetId })
        .from(stocktakeItems)
        .where(eq(stocktakeItems.stocktakeId, stocktakeId)),
    ]);

    const scannedIds = new Set(scannedItems.map((i) => i.assetId).filter(Boolean));
    const missingAssets = expectedAssets.filter((a) => !scannedIds.has(a.assetId));

    if (missingAssets.length > 0) {
      await tx.insert(stocktakeItems).values(
        missingAssets.map((a) => ({
          stocktakeId,
          assetId: a.assetId,
          scannedCode: a.assetCode,
          expectedUnitId: a.currentUnitId,
          expectedLocationId: a.currentLocationId,
          resultCode: "MISSING",
          notes: "Tidak ditemukan saat penutupan sesi opname",
          checkedBy: ctx.userId,
        })),
      );

      await tx
        .update(assets)
        .set({
          assetStatus: "HILANG",
          rowVersion: sql`${assets.rowVersion} + 1`,
          updatedAt: new Date(),
          updatedBy: ctx.userId,
        })
        .where(inArray(assets.assetId, missingAssets.map((m) => m.assetId)));
    }

    await tx
      .update(stocktakes)
      .set({ status: "CLOSED", closedAt: new Date() })
      .where(eq(stocktakes.stocktakeId, stocktakeId));

    await writeAuditLog(
      {
        actorId: ctx.userId,
        actorRole: ctx.roles[0]?.role ?? null,
        action: "STOCKTAKE_CLOSED",
        entityType: "stocktakes",
        entityId: stocktakeId,
        afterJson: {
          expectedCount: expectedAssets.length,
          missingCount: missingAssets.length,
        },
      },
      tx,
    );
  });
}
