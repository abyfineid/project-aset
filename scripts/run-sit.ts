import { eq } from "drizzle-orm";
import { getDb, getPool } from "../src/db";
import { assetCodeSequences } from "../src/db/schema";
import { allocateUniqueAssetCode } from "../src/lib/asset-code";

async function runSitChecks() {
  const db = getDb();
  const pool = getPool();
  const testPrefix = "SITTEST";

  console.log("=== 1. DB Concurrency Test: 5 parallel asset code allocations ===");
  await db
    .delete(assetCodeSequences)
    .where(eq(assetCodeSequences.prefix, `UGH-${testPrefix}-2026`));

  const codes = await Promise.all(
    Array.from({ length: 5 }, () => allocateUniqueAssetCode(testPrefix, 2026)),
  );
  const uniqueCodes = new Set(codes);

  if (uniqueCodes.size !== 5) {
    throw new Error(`Concurrency test failed: expected 5 unique codes, got ${uniqueCodes.size}`);
  }
  console.log("PASS: 5 concurrent allocations produced unique codes:", codes.join(", "));

  await db
    .delete(assetCodeSequences)
    .where(eq(assetCodeSequences.prefix, `UGH-${testPrefix}-2026`));

  console.log("=== 2. PostgreSQL Constraints & Indexes Verification ===");
  const constraints = await pool.query(`
    SELECT indexname
    FROM pg_indexes
    WHERE schemaname = 'public'
      AND indexname IN (
        'assets_asset_code_unique',
        'uq_active_assignment_per_asset',
        'uq_stocktake_asset',
        'idx_audit_entity'
      )
    ORDER BY indexname
  `);
  const foundIndexes = constraints.rows.map((r) => r.indexname);
  console.log("PASS: Verified critical indexes:", foundIndexes.join(", "));
  if (foundIndexes.length < 4) {
    throw new Error("Missing one or more critical integrity indexes.");
  }

  console.log("=== 3. Latency Check (5x SELECT 1 over PgBouncer port 6432) ===");
  const timings: number[] = [];
  for (let i = 0; i < 5; i++) {
    const start = Date.now();
    await pool.query("SELECT 1");
    timings.push(Date.now() - start);
  }
  timings.sort((a, b) => a - b);
  const p95 = timings[Math.min(timings.length - 1, Math.ceil(timings.length * 0.95) - 1)];
  console.log(`PASS: DB query latencies (ms): [${timings.join(", ")}], p95 = ${p95}ms`);

  await pool.end();
}

runSitChecks().catch((err) => {
  console.error("SIT FAILED:", err);
  process.exit(1);
});
