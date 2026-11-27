import { getPool } from "../src/db";

const REQUIRED_TABLES = [
  "account",
  "approval_steps",
  "asset_assignments",
  "asset_categories",
  "asset_code_sequences",
  "asset_financials",
  "asset_transactions",
  "asset_types",
  "assets",
  "attachments",
  "audit_logs",
  "funding_sources",
  "locations",
  "maintenance_orders",
  "org_units",
  "session",
  "stocktake_items",
  "stocktakes",
  "user",
  "user_role_assignments",
  "vendors",
  "verification",
];

async function verifyProductionReadiness() {
  const pool = getPool();

  console.log("=== 1. Verifying All 22 Required Tables ===");
  const tablesRes = await pool.query(
    "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name",
  );
  const existing = new Set(tablesRes.rows.map((r) => r.table_name));
  const missing = REQUIRED_TABLES.filter((t) => !existing.has(t));
  if (missing.length > 0) {
    throw new Error(`Missing tables: ${missing.join(", ")}`);
  }
  console.log(`PASS: All ${REQUIRED_TABLES.length} required tables present.`);

  console.log("=== 2. Verifying Referential Integrity & Uniqueness ===");
  const dupCodes = await pool.query(
    "SELECT asset_code, count(*) FROM assets GROUP BY asset_code HAVING count(*) > 1",
  );
  if (dupCodes.rows.length > 0) {
    throw new Error(`Duplicate asset_code detected: ${dupCodes.rows.length}`);
  }

  const orphanAssets = await pool.query(
    "SELECT count(*)::int AS cnt FROM assets a LEFT JOIN asset_categories c ON a.category_id = c.id WHERE c.id IS NULL",
  );
  if (orphanAssets.rows[0].cnt > 0) {
    throw new Error(`Orphan assets without valid category: ${orphanAssets.rows[0].cnt}`);
  }

  const dupActiveAssign = await pool.query(
    "SELECT asset_id, count(*) FROM asset_assignments WHERE end_at IS NULL AND is_group_exception = false GROUP BY asset_id HAVING count(*) > 1",
  );
  if (dupActiveAssign.rows.length > 0) {
    throw new Error(`Multiple active assignments detected for ${dupActiveAssign.rows.length} assets`);
  }
  console.log("PASS: Zero duplicate asset codes, zero orphan categories, zero dual active assignments.");

  console.log("=== 3. Baseline Table Row Counts ===");
  const counts = await pool.query(`
    SELECT
      (SELECT count(*)::int FROM org_units) AS org_units,
      (SELECT count(*)::int FROM locations) AS locations,
      (SELECT count(*)::int FROM asset_categories) AS asset_categories,
      (SELECT count(*)::int FROM vendors) AS vendors,
      (SELECT count(*)::int FROM funding_sources) AS funding_sources,
      (SELECT count(*)::int FROM "user") AS users,
      (SELECT count(*)::int FROM user_role_assignments) AS role_assignments,
      (SELECT count(*)::int FROM assets) AS assets,
      (SELECT count(*)::int FROM asset_transactions) AS transactions,
      (SELECT count(*)::int FROM maintenance_orders) AS maintenance_orders,
      (SELECT count(*)::int FROM stocktakes) AS stocktakes,
      (SELECT count(*)::int FROM attachments) AS attachments,
      (SELECT count(*)::int FROM audit_logs) AS audit_logs
  `);
  console.log("ROW COUNTS:", JSON.stringify(counts.rows[0]));

  await pool.end();
}

verifyProductionReadiness().catch((err) => {
  console.error("READINESS CHECK FAILED:", err);
  process.exit(1);
});
