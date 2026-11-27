import "server-only";
import { and, desc, eq, inArray, or, sql, type SQL } from "drizzle-orm";
import { getDb } from "@/db";
import {
  assetCategories,
  assets,
  assetTransactions,
  auditLogs,
  locations,
  maintenanceOrders,
  orgUnits,
} from "@/db/schema";
import { writeAuditLog } from "@/lib/audit";
import type { AuthenticatedContext } from "@/lib/auth-session";
import { hasActionPermission } from "@/lib/rbac";

function buildReportScopeCondition(ctx: AuthenticatedContext): SQL | undefined {
  const hasGlobal = ctx.roles.some(
    (r) =>
      r.isActive &&
      !r.orgUnitId &&
      !r.locationId &&
      ["ADMIN_SISTEM", "PENGELOLA_ASET", "KEUANGAN", "PIMPINAN", "AUDITOR"].includes(r.role),
  );
  if (hasGlobal) return undefined;

  const unitIds = ctx.roles.filter((r) => r.isActive && r.orgUnitId).map((r) => r.orgUnitId!);
  const locIds = ctx.roles.filter((r) => r.isActive && r.locationId).map((r) => r.locationId!);
  const clauses: SQL[] = [];
  if (unitIds.length > 0) clauses.push(inArray(assets.currentUnitId, unitIds));
  if (locIds.length > 0) clauses.push(inArray(assets.currentLocationId, locIds));
  if (clauses.length === 0) return sql`1 = 0`;
  return clauses.length === 1 ? clauses[0] : or(...clauses);
}

export async function getOperationalKpisAndReports(ctx: AuthenticatedContext) {
  if (!hasActionPermission(ctx.roles, "asset:read")) {
    throw new Error("Forbidden");
  }

  const db = getDb();
  const canReadAudit = hasActionPermission(ctx.roles, "audit:read");
  const canReadFinancial = hasActionPermission(ctx.roles, "asset:read_financial");
  const scopeFilter = buildReportScopeCondition(ctx);

  const exceptionFilter = sql`(${assets.conditionCode} != 'BAIK' OR ${assets.currentLocationId} IS NULL OR ${assets.assetStatus} IN ('HILANG', 'RUSAK'))`;
  const damagedWhere = scopeFilter ? and(scopeFilter, exceptionFilter) : exceptionFilter;

  const [kpiCounts, damagedOrIdle, recentAudits, txCounts, maintCounts] = await Promise.all([
    db
      .select({
        totalActive: sql<number>`count(*) filter (where ${assets.isActive} = true)::int`,
        withoutLocation: sql<number>`count(*) filter (where ${assets.isActive} = true and ${assets.currentLocationId} is null)::int`,
        withoutCustodian: sql<number>`count(*) filter (where ${assets.isActive} = true and ${assets.custodianUserId} is null)::int`,
        inUseCount: sql<number>`count(*) filter (where ${assets.isActive} = true and ${assets.assetStatus} = 'DIGUNAKAN')::int`,
      })
      .from(assets)
      .where(scopeFilter),
    db
      .select({
        assetId: assets.assetId,
        assetCode: assets.assetCode,
        assetName: assets.assetName,
        conditionCode: assets.conditionCode,
        assetStatus: assets.assetStatus,
        unitName: orgUnits.name,
        locationName: locations.name,
      })
      .from(assets)
      .leftJoin(orgUnits, eq(assets.currentUnitId, orgUnits.id))
      .leftJoin(locations, eq(assets.currentLocationId, locations.id))
      .where(damagedWhere)
      .orderBy(desc(assets.updatedAt))
      .limit(50),
    canReadAudit
      ? db.select().from(auditLogs).orderBy(desc(auditLogs.eventAt)).limit(50)
      : Promise.resolve([]),
    db
      .select({
        type: assetTransactions.transactionType,
        status: assetTransactions.approvalStatus,
        count: sql<number>`count(*)::int`,
      })
      .from(assetTransactions)
      .groupBy(assetTransactions.transactionType, assetTransactions.approvalStatus),
    db
      .select({
        status: maintenanceOrders.status,
        count: sql<number>`count(*)::int`,
        totalCost: sql<string>`coalesce(sum(${maintenanceOrders.cost}), 0)::text`,
      })
      .from(maintenanceOrders)
      .groupBy(maintenanceOrders.status),
  ]);

  const kpi = kpiCounts[0] ?? {
    totalActive: 0,
    withoutLocation: 0,
    withoutCustodian: 0,
    inUseCount: 0,
  };

  return {
    kpi,
    damagedOrIdle,
    recentAudits,
    txCounts,
    maintCounts,
    canReadAudit,
    canReadFinancial,
  };
}

function escapeCsvCell(value: unknown): string {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function exportAssetRegisterCsv(ctx: AuthenticatedContext): Promise<string> {
  if (!hasActionPermission(ctx.roles, "export:data")) {
    throw new Error("Forbidden: role Anda tidak berwenang mengekspor data.");
  }

  const db = getDb();
  const canReadFinancial = hasActionPermission(ctx.roles, "asset:read_financial");
  const scopeFilter = buildReportScopeCondition(ctx);

  const rows = await db
    .select({
      assetCode: assets.assetCode,
      legacyCode: assets.legacyCode,
      assetName: assets.assetName,
      category: assetCategories.name,
      serialNumber: assets.serialNumber,
      acquisitionDate: assets.acquisitionDate,
      acquisitionCost: assets.acquisitionCost,
      conditionCode: assets.conditionCode,
      assetStatus: assets.assetStatus,
      unit: orgUnits.name,
      location: locations.name,
    })
    .from(assets)
    .leftJoin(assetCategories, eq(assets.categoryId, assetCategories.id))
    .leftJoin(orgUnits, eq(assets.currentUnitId, orgUnits.id))
    .leftJoin(locations, eq(assets.currentLocationId, locations.id))
    .where(scopeFilter)
    .orderBy(assets.assetCode);

  const headers = [
    "Kode Aset",
    "Legacy Code",
    "Nama Aset",
    "Kategori",
    "Nomor Seri",
    "Tgl Perolehan",
    ...(canReadFinancial ? ["Nilai Perolehan"] : []),
    "Kondisi",
    "Status",
    "Unit",
    "Lokasi",
  ];

  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((r) =>
      [
        r.assetCode,
        r.legacyCode,
        r.assetName,
        r.category,
        r.serialNumber,
        r.acquisitionDate,
        ...(canReadFinancial ? [r.acquisitionCost] : []),
        r.conditionCode,
        r.assetStatus,
        r.unit,
        r.location,
      ]
        .map(escapeCsvCell)
        .join(","),
    ),
  ];

  await writeAuditLog({
    actorId: ctx.userId,
    actorRole: ctx.roles[0]?.role ?? null,
    action: "REPORT_EXPORTED_CSV",
    entityType: "reports",
    entityId: "asset-register",
    afterJson: { rowCount: rows.length, includeFinancial: canReadFinancial },
  });

  // UTF-8 BOM for seamless Excel compatibility on Windows
  return `\uFEFF${lines.join("\r\n")}`;
}
