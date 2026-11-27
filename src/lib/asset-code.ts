import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import { assetCodeSequences } from "@/db/schema";

/**
 * Format kode aset stabil (tidak bergantung nama unit yang bisa berubah):
 * UGH-[KATEGORI]-[TAHUN]-[NOMOR_URUT_6_DIGIT]
 */
export function buildAssetCodePrefix(categoryCode: string, year: number): string {
  const cleanCategory = categoryCode
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 12);

  if (!cleanCategory) {
    throw new Error("Category code must contain alphanumeric characters.");
  }
  if (!Number.isInteger(year) || year < 1990 || year > 2100) {
    throw new Error("Acquisition year is out of valid range.");
  }

  return `UGH-${cleanCategory}-${year}`;
}

export function formatAssetCode(prefix: string, sequenceNumber: number): string {
  if (!Number.isInteger(sequenceNumber) || sequenceNumber < 1) {
    throw new Error("Sequence number must be a positive integer.");
  }
  return `${prefix}-${String(sequenceNumber).padStart(6, "0")}`;
}

export async function allocateUniqueAssetCode(
  categoryCode: string,
  acquisitionYear: number,
  tx?: Parameters<Parameters<ReturnType<typeof getDb>["transaction"]>[0]>[0],
): Promise<string> {
  const prefix = buildAssetCodePrefix(categoryCode, acquisitionYear);
  const executor = tx ?? getDb();

  const [row] = await executor
    .insert(assetCodeSequences)
    .values({ prefix, lastSeq: 1 })
    .onConflictDoUpdate({
      target: assetCodeSequences.prefix,
      set: {
        lastSeq: sql`${assetCodeSequences.lastSeq} + 1`,
        updatedAt: sql`NOW()`,
      },
    })
    .returning({ lastSeq: assetCodeSequences.lastSeq });

  return formatAssetCode(prefix, row.lastSeq);
}
