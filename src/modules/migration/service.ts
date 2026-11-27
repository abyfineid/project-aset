import "server-only";
import { isNotNull } from "drizzle-orm";
import { getDb } from "@/db";
import {
  assetAssignments,
  assetCategories,
  assets,
  assetTransactions,
  locations,
  orgUnits,
} from "@/db/schema";
import { allocateUniqueAssetCode } from "@/lib/asset-code";
import { writeAuditLog } from "@/lib/audit";
import type { AuthenticatedContext } from "@/lib/auth-session";
import { hasActionPermission } from "@/lib/rbac";
import { parseCsvRecords } from "./csv-parser";
import { MigrationRowSchema, type MigrationRowInput } from "./schemas";

export interface MigrationRowReport {
  rowNumber: number;
  legacyCode: string;
  assetName: string;
  generatedAssetCode: string | null;
  status: "VALID" | "IMPORTED" | "DUPLICATE" | "FAILED";
  reason: string;
}

export interface MigrationImportSummary {
  mode: "DRY_RUN" | "COMMIT";
  totalRows: number;
  importedOrValidCount: number;
  duplicateCount: number;
  failedCount: number;
  results: MigrationRowReport[];
}

export async function runAssetMigrationImport(
  ctx: AuthenticatedContext,
  params: { csvText: string; mode: "DRY_RUN" | "COMMIT" },
): Promise<MigrationImportSummary> {
  if (!hasActionPermission(ctx.roles, "asset:register")) {
    throw new Error("Forbidden: hanya Pengelola Aset yang berwenang melakukan impor data.");
  }

  const { headers, rows } = parseCsvRecords(params.csvText);
  if (headers.length === 0 || rows.length === 0) {
    throw new Error("File CSV kosong atau tidak memiliki baris data.");
  }

  if (rows.length > 500) {
    throw new Error("Maksimal 500 baris per batch impor untuk menjaga keandalan transaksi.");
  }

  const db = getDb();
  const [categories, units, locs, existingAssets] = await Promise.all([
    db.select().from(assetCategories),
    db.select().from(orgUnits),
    db.select().from(locations),
    db
      .select({
        legacyCode: assets.legacyCode,
        categoryId: assets.categoryId,
        serialNumber: assets.serialNumber,
      })
      .from(assets)
      .where(isNotNull(assets.legacyCode)),
  ]);

  const categoryByCode = new Map(
    categories.filter((c) => c.isActive).map((c) => [c.code.toUpperCase(), c]),
  );
  const unitByCode = new Map(
    units.filter((u) => u.isActive).map((u) => [u.code.toUpperCase(), u]),
  );
  const locationByCode = new Map(
    locs.filter((l) => l.isActive).map((l) => [l.code.toUpperCase(), l]),
  );

  const seenLegacyCodes = new Set(
    existingAssets
      .map((a) => a.legacyCode?.trim().toUpperCase())
      .filter((v): v is string => Boolean(v)),
  );
  const seenSerialKeys = new Set(
    existingAssets
      .filter((a) => a.serialNumber)
      .map((a) => `${a.categoryId}:${a.serialNumber!.trim().toUpperCase()}`),
  );

  const results: MigrationRowReport[] = [];
  const validPayloads: Array<{
    rowNumber: number;
    parsed: MigrationRowInput;
    categoryId: string;
    categoryCode: string;
    unitId: string | null;
    locationId: string | null;
  }> = [];

  for (let idx = 0; idx < rows.length; idx++) {
    const rowNumber = idx + 2; // 1-based + header row
    const raw = rows[idx];
    const parsedResult = MigrationRowSchema.safeParse(raw);

    if (!parsedResult.success) {
      results.push({
        rowNumber,
        legacyCode: raw.legacy_code || "-",
        assetName: raw.asset_name || "-",
        generatedAssetCode: null,
        status: "FAILED",
        reason: parsedResult.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "),
      });
      continue;
    }

    const data = parsedResult.data;
    const legacyUpper = data.legacy_code.toUpperCase();
    const cat = categoryByCode.get(data.category_code.toUpperCase());

    if (!cat) {
      results.push({
        rowNumber,
        legacyCode: data.legacy_code,
        assetName: data.asset_name,
        generatedAssetCode: null,
        status: "FAILED",
        reason: `Kategori '${data.category_code}' tidak ditemukan atau nonaktif`,
      });
      continue;
    }

    const unit = data.unit_code ? unitByCode.get(data.unit_code.toUpperCase()) : undefined;
    if (data.unit_code && !unit) {
      results.push({
        rowNumber,
        legacyCode: data.legacy_code,
        assetName: data.asset_name,
        generatedAssetCode: null,
        status: "FAILED",
        reason: `Unit '${data.unit_code}' tidak ditemukan atau nonaktif`,
      });
      continue;
    }

    const loc = data.location_code ? locationByCode.get(data.location_code.toUpperCase()) : undefined;
    if (data.location_code && !loc) {
      results.push({
        rowNumber,
        legacyCode: data.legacy_code,
        assetName: data.asset_name,
        generatedAssetCode: null,
        status: "FAILED",
        reason: `Lokasi '${data.location_code}' tidak ditemukan atau nonaktif`,
      });
      continue;
    }

    if (seenLegacyCodes.has(legacyUpper)) {
      results.push({
        rowNumber,
        legacyCode: data.legacy_code,
        assetName: data.asset_name,
        generatedAssetCode: null,
        status: "DUPLICATE",
        reason: `legacy_code '${data.legacy_code}' sudah terdaftar atau ganda di file`,
      });
      continue;
    }

    const serialKey = data.serial_number
      ? `${cat.id}:${data.serial_number.toUpperCase()}`
      : null;

    if (serialKey && seenSerialKeys.has(serialKey)) {
      results.push({
        rowNumber,
        legacyCode: data.legacy_code,
        assetName: data.asset_name,
        generatedAssetCode: null,
        status: "DUPLICATE",
        reason: `serial_number '${data.serial_number}' ganda pada kategori ${cat.code}`,
      });
      continue;
    }

    seenLegacyCodes.add(legacyUpper);
    if (serialKey) seenSerialKeys.add(serialKey);

    validPayloads.push({
      rowNumber,
      parsed: data,
      categoryId: cat.id,
      categoryCode: cat.code,
      unitId: unit?.id ?? null,
      locationId: loc?.id ?? null,
    });

    if (params.mode === "DRY_RUN") {
      results.push({
        rowNumber,
        legacyCode: data.legacy_code,
        assetName: data.asset_name,
        generatedAssetCode: `UGH-${cat.code.toUpperCase()}-${data.acquisition_date.slice(0, 4)}-XXXXXX`,
        status: "VALID",
        reason: "Lolos validasi staging",
      });
    }
  }

  if (params.mode === "COMMIT" && validPayloads.length > 0) {
    await db.transaction(async (tx) => {
      for (const item of validPayloads) {
        const year = Number(item.parsed.acquisition_date.slice(0, 4));
        const assetCode = await allocateUniqueAssetCode(item.categoryCode, year, tx);
        const initialStatus = item.unitId && item.locationId ? "DIGUNAKAN" : "TERSEDIA";

        const [created] = await tx
          .insert(assets)
          .values({
            assetCode,
            barcodeValue: assetCode,
            legacyCode: item.parsed.legacy_code,
            assetName: item.parsed.asset_name,
            categoryId: item.categoryId,
            serialNumber: item.parsed.serial_number || null,
            brand: item.parsed.brand || null,
            model: item.parsed.model || null,
            specification: item.parsed.specification || null,
            acquisitionDate: item.parsed.acquisition_date,
            acquisitionMethod: item.parsed.acquisition_method,
            acquisitionCost: item.parsed.acquisition_cost.toFixed(2),
            conditionCode: item.parsed.condition_code,
            assetStatus: initialStatus,
            currentUnitId: item.unitId,
            currentLocationId: item.locationId,
            assignmentStartDate: item.locationId ? item.parsed.acquisition_date : null,
            createdBy: ctx.userId,
            updatedBy: ctx.userId,
          })
          .returning();

        const txNo = `TRX-MIG-${Date.now()}-${created.assetId.slice(0, 6).toUpperCase()}`;
        const [txRec] = await tx
          .insert(assetTransactions)
          .values({
            transactionNo: txNo,
            assetId: created.assetId,
            transactionType: "PENERIMAAN",
            effectiveDate: item.parsed.acquisition_date,
            toUnitId: item.unitId,
            toLocationId: item.locationId,
            reason: item.parsed.notes || `Migrasi data lama (${item.parsed.legacy_code})`,
            approvalStatus: "APPROVED",
            createdBy: ctx.userId,
          })
          .returning();

        if (item.unitId && item.locationId) {
          await tx.insert(assetAssignments).values({
            assetId: created.assetId,
            unitId: item.unitId,
            locationId: item.locationId,
            transactionId: txRec.transactionId,
            reason: `Penempatan awal migrasi (${item.parsed.legacy_code})`,
            createdBy: ctx.userId,
          });
        }

        results.push({
          rowNumber: item.rowNumber,
          legacyCode: item.parsed.legacy_code,
          assetName: item.parsed.asset_name,
          generatedAssetCode: assetCode,
          status: "IMPORTED",
          reason: "Berhasil diimpor ke register aset",
        });
      }

      await writeAuditLog(
        {
          actorId: ctx.userId,
          actorRole: ctx.roles[0]?.role ?? null,
          action: "MIGRATION_BATCH_IMPORTED",
          entityType: "assets",
          entityId: "batch-import",
          afterJson: {
            totalRows: rows.length,
            importedCount: validPayloads.length,
            duplicateCount: results.filter((r) => r.status === "DUPLICATE").length,
            failedCount: results.filter((r) => r.status === "FAILED").length,
          },
          reason: "Impor data migrasi CSV",
        },
        tx,
      );
    });
  }

  results.sort((a, b) => a.rowNumber - b.rowNumber);

  return {
    mode: params.mode,
    totalRows: rows.length,
    importedOrValidCount: validPayloads.length,
    duplicateCount: results.filter((r) => r.status === "DUPLICATE").length,
    failedCount: results.filter((r) => r.status === "FAILED").length,
    results,
  };
}
