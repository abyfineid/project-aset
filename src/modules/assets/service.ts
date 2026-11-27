import "server-only";
import { and, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import QRCode from "qrcode";
import { getDb } from "@/db";
import {
  assetAssignments,
  assetCategories,
  assetFinancials,
  assets,
  assetTransactions,
  attachments,
  locations,
  maintenanceOrders,
  orgUnits,
} from "@/db/schema";
import { allocateUniqueAssetCode } from "@/lib/asset-code";
import { writeAuditLog } from "@/lib/audit";
import type { AuthenticatedContext } from "@/lib/auth-session";
import { canAccessScope, hasActionPermission } from "@/lib/rbac";
import { AssetSearchSchema, RecordAttachmentSchema, RegisterAssetSchema } from "./schemas";

function buildScopeCondition(ctx: AuthenticatedContext): SQL | undefined {
  const hasGlobalRead = ctx.roles.some(
    (r) =>
      r.isActive &&
      !r.orgUnitId &&
      !r.locationId &&
      ["ADMIN_SISTEM", "PENGELOLA_ASET", "KEUANGAN", "PIMPINAN", "AUDITOR"].includes(r.role),
  );
  if (hasGlobalRead) return undefined;

  const scopedUnitIds = ctx.roles
    .filter((r) => r.isActive && r.orgUnitId)
    .map((r) => r.orgUnitId!);
  const scopedLocationIds = ctx.roles
    .filter((r) => r.isActive && r.locationId)
    .map((r) => r.locationId!);

  const clauses: SQL[] = [];
  if (scopedUnitIds.length > 0) {
    clauses.push(inArray(assets.currentUnitId, scopedUnitIds));
  }
  if (scopedLocationIds.length > 0) {
    clauses.push(inArray(assets.currentLocationId, scopedLocationIds));
  }
  if (clauses.length === 0) {
    return sql`1 = 0`;
  }
  return clauses.length === 1 ? clauses[0] : or(...clauses);
}

export async function getDashboardSummary(ctx: AuthenticatedContext) {
  if (!hasActionPermission(ctx.roles, "asset:read")) {
    throw new Error("Forbidden");
  }
  const db = getDb();
  const scopeFilter = buildScopeCondition(ctx);
  const baseWhere = scopeFilter
    ? and(eq(assets.isActive, true), scopeFilter)
    : eq(assets.isActive, true);

  const [totalsRow] = await db
    .select({
      totalActive: sql<number>`count(*)::int`,
    })
    .from(assets)
    .where(baseWhere);

  const byStatus = await db
    .select({
      status: assets.assetStatus,
      count: sql<number>`count(*)::int`,
    })
    .from(assets)
    .where(scopeFilter)
    .groupBy(assets.assetStatus);

  const byCondition = await db
    .select({
      condition: assets.conditionCode,
      count: sql<number>`count(*)::int`,
    })
    .from(assets)
    .where(baseWhere)
    .groupBy(assets.conditionCode);

  const [pendingTx] = await db
    .select({
      count: sql<number>`count(*)::int`,
    })
    .from(assetTransactions)
    .where(eq(assetTransactions.approvalStatus, "PENDING"));

  return {
    totalActive: totalsRow?.totalActive ?? 0,
    pendingTransactions: pendingTx?.count ?? 0,
    byStatus,
    byCondition,
  };
}

export async function listAssets(ctx: AuthenticatedContext, rawFilters: unknown) {
  if (!hasActionPermission(ctx.roles, "asset:read")) {
    throw new Error("Forbidden");
  }
  const filters = AssetSearchSchema.parse(rawFilters);
  const db = getDb();

  const conditions: SQL[] = [];
  const scopeFilter = buildScopeCondition(ctx);
  if (scopeFilter) conditions.push(scopeFilter);

  if (filters.q) {
    const pattern = `%${filters.q}%`;
    const searchOr = or(
      ilike(assets.assetCode, pattern),
      ilike(assets.assetName, pattern),
      ilike(assets.serialNumber, pattern),
      ilike(assets.legacyCode, pattern),
      ilike(assets.brand, pattern),
    );
    if (searchOr) conditions.push(searchOr);
  }
  if (filters.categoryId) conditions.push(eq(assets.categoryId, filters.categoryId));
  if (filters.unitId) conditions.push(eq(assets.currentUnitId, filters.unitId));
  if (filters.locationId) conditions.push(eq(assets.currentLocationId, filters.locationId));
  if (filters.status) conditions.push(eq(assets.assetStatus, filters.status));

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
  const offset = (filters.page - 1) * filters.pageSize;

  const [countRow] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(assets)
    .where(whereClause);

  const rows = await db
    .select({
      assetId: assets.assetId,
      assetCode: assets.assetCode,
      assetName: assets.assetName,
      serialNumber: assets.serialNumber,
      conditionCode: assets.conditionCode,
      assetStatus: assets.assetStatus,
      acquisitionDate: assets.acquisitionDate,
      categoryName: assetCategories.name,
      unitName: orgUnits.name,
      locationName: locations.name,
    })
    .from(assets)
    .leftJoin(assetCategories, eq(assets.categoryId, assetCategories.id))
    .leftJoin(orgUnits, eq(assets.currentUnitId, orgUnits.id))
    .leftJoin(locations, eq(assets.currentLocationId, locations.id))
    .where(whereClause)
    .orderBy(desc(assets.createdAt))
    .limit(filters.pageSize)
    .offset(offset);

  return {
    items: rows,
    total: countRow?.total ?? 0,
    page: filters.page,
    pageSize: filters.pageSize,
  };
}

export async function registerAsset(ctx: AuthenticatedContext, rawInput: unknown) {
  if (!hasActionPermission(ctx.roles, "asset:register")) {
    throw new Error("Forbidden: role Anda tidak berwenang meregistrasi aset.");
  }

  const parsed = RegisterAssetSchema.parse(rawInput);
  if (
    parsed.initialStatus === "DIGUNAKAN" &&
    (!parsed.currentUnitId || !parsed.currentLocationId)
  ) {
    throw new Error("Aset berstatus DIGUNAKAN wajib memiliki unit dan lokasi penempatan.");
  }

  const db = getDb();
  const acquisitionYear = Number(parsed.acquisitionDate.slice(0, 4));

  return db.transaction(async (tx) => {
    const [category] = await tx
      .select()
      .from(assetCategories)
      .where(eq(assetCategories.id, parsed.categoryId))
      .limit(1);

    if (!category || !category.isActive) {
      throw new Error("Kategori aset tidak ditemukan atau nonaktif.");
    }

    if (parsed.serialNumber) {
      const [dupSerial] = await tx
        .select({ assetId: assets.assetId, assetCode: assets.assetCode })
        .from(assets)
        .where(
          and(
            eq(assets.categoryId, parsed.categoryId),
            eq(assets.serialNumber, parsed.serialNumber),
          ),
        )
        .limit(1);

      if (dupSerial) {
        throw new Error(
          `Nomor seri '${parsed.serialNumber}' sudah terdaftar pada kategori yang sama (${dupSerial.assetCode}).`,
        );
      }
    }

    const assetCode = await allocateUniqueAssetCode(category.code, acquisitionYear, tx);

    const [created] = await tx
      .insert(assets)
      .values({
        assetCode,
        barcodeValue: assetCode,
        legacyCode: parsed.legacyCode || null,
        assetName: parsed.assetName,
        categoryId: parsed.categoryId,
        typeId: parsed.typeId || null,
        serialNumber: parsed.serialNumber || null,
        brand: parsed.brand || null,
        model: parsed.model || null,
        specification: parsed.specification || null,
        acquisitionDate: parsed.acquisitionDate,
        acquisitionMethod: parsed.acquisitionMethod,
        vendorId: parsed.vendorId || null,
        fundingSourceId: parsed.fundingSourceId || null,
        purchaseDocNo: parsed.purchaseDocNo || null,
        acquisitionCost: parsed.acquisitionCost.toFixed(2),
        conditionCode: parsed.conditionCode,
        assetStatus: parsed.initialStatus,
        currentUnitId: parsed.currentUnitId || null,
        currentLocationId: parsed.currentLocationId || null,
        custodianUserId: parsed.custodianUserId || null,
        assignmentStartDate: parsed.currentLocationId ? parsed.acquisitionDate : null,
        warrantyEndDate: parsed.warrantyEndDate || null,
        isGroupAsset: parsed.isGroupAsset,
        createdBy: ctx.userId,
        updatedBy: ctx.userId,
      })
      .returning();

    const txNo = `TRX-RCV-${Date.now()}-${created.assetId.slice(0, 6).toUpperCase()}`;
    const [txRecord] = await tx
      .insert(assetTransactions)
      .values({
        transactionNo: txNo,
        assetId: created.assetId,
        transactionType: "PENERIMAAN",
        effectiveDate: parsed.acquisitionDate,
        toUnitId: parsed.currentUnitId || null,
        toLocationId: parsed.currentLocationId || null,
        toCustodianId: parsed.custodianUserId || null,
        reason: parsed.reason,
        approvalStatus: parsed.initialStatus === "DRAFT" ? "DRAFT" : "APPROVED",
        createdBy: ctx.userId,
      })
      .returning();

    if (parsed.currentUnitId && parsed.currentLocationId) {
      await tx.insert(assetAssignments).values({
        assetId: created.assetId,
        unitId: parsed.currentUnitId,
        locationId: parsed.currentLocationId,
        custodianId: parsed.custodianUserId || null,
        transactionId: txRecord.transactionId,
        isGroupException: parsed.isGroupAsset,
        reason: parsed.reason,
        createdBy: ctx.userId,
      });
    }

    await writeAuditLog(
      {
        actorId: ctx.userId,
        actorRole: ctx.roles[0]?.role ?? null,
        action: "ASSET_REGISTERED",
        entityType: "assets",
        entityId: created.assetId,
        afterJson: created,
        reason: parsed.reason,
      },
      tx,
    );

    return created;
  });
}

export async function getAssetDetail(ctx: AuthenticatedContext, assetId: string) {
  const db = getDb();
  const [asset] = await db
    .select()
    .from(assets)
    .where(eq(assets.assetId, assetId))
    .limit(1);

  if (!asset) {
    return null;
  }

  if (
    !canAccessScope(ctx.roles, "asset:read", {
      orgUnitId: asset.currentUnitId,
      locationId: asset.currentLocationId,
    })
  ) {
    throw new Error("Forbidden");
  }

  const canReadFinancial = hasActionPermission(ctx.roles, "asset:read_financial");

  const [categoryRow, unitRow, locationRow, assignments, txs, maintenance, files, financialRow, qrSvg] =
    await Promise.all([
      db.select().from(assetCategories).where(eq(assetCategories.id, asset.categoryId)).limit(1),
      asset.currentUnitId
        ? db.select().from(orgUnits).where(eq(orgUnits.id, asset.currentUnitId)).limit(1)
        : Promise.resolve([]),
      asset.currentLocationId
        ? db.select().from(locations).where(eq(locations.id, asset.currentLocationId)).limit(1)
        : Promise.resolve([]),
      db
        .select()
        .from(assetAssignments)
        .where(eq(assetAssignments.assetId, assetId))
        .orderBy(desc(assetAssignments.startAt)),
      db
        .select()
        .from(assetTransactions)
        .where(eq(assetTransactions.assetId, assetId))
        .orderBy(desc(assetTransactions.transactionDate)),
      db
        .select()
        .from(maintenanceOrders)
        .where(eq(maintenanceOrders.assetId, assetId))
        .orderBy(desc(maintenanceOrders.requestedAt)),
      db
        .select()
        .from(attachments)
        .where(and(eq(attachments.entityType, "ASSET"), eq(attachments.entityId, assetId)))
        .orderBy(desc(attachments.createdAt)),
      canReadFinancial
        ? db.select().from(assetFinancials).where(eq(assetFinancials.assetId, assetId)).limit(1)
        : Promise.resolve([]),
      QRCode.toString(asset.barcodeValue, {
        type: "svg",
        margin: 1,
        width: 160,
      }),
    ]);

  return {
    asset: {
      ...asset,
      acquisitionCost: canReadFinancial ? asset.acquisitionCost : null,
    },
    canReadFinancial,
    category: categoryRow[0] ?? null,
    unit: unitRow[0] ?? null,
    location: locationRow[0] ?? null,
    assignments,
    transactions: txs,
    maintenanceOrders: maintenance,
    attachments: files,
    financial: financialRow[0] ?? null,
    qrSvg,
  };
}

export async function recordAttachmentMetadata(
  ctx: AuthenticatedContext,
  rawInput: unknown,
) {
  if (
    !hasActionPermission(ctx.roles, "asset:register") &&
    !hasActionPermission(ctx.roles, "tx:request")
  ) {
    throw new Error("Forbidden");
  }
  const parsed = RecordAttachmentSchema.parse(rawInput);
  const db = getDb();

  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(attachments)
      .values({
        entityType: parsed.entityType,
        entityId: parsed.entityId,
        documentType: parsed.documentType,
        fileName: parsed.fileName,
        mimeType: parsed.mimeType,
        fileSize: parsed.fileSize,
        sha256Checksum: parsed.sha256Checksum.toLowerCase(),
        blobPathname: parsed.blobPathname,
        uploadedBy: ctx.userId,
      })
      .returning();

    await writeAuditLog(
      {
        actorId: ctx.userId,
        actorRole: ctx.roles[0]?.role ?? null,
        action: "ATTACHMENT_RECORDED",
        entityType: parsed.entityType,
        entityId: parsed.entityId,
        afterJson: created,
      },
      tx,
    );

    return created;
  });
}
