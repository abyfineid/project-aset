import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { getPool } from "../src/db";

const BACKUP_TABLES = [
  "org_units",
  "locations",
  "asset_categories",
  "asset_types",
  "vendors",
  "funding_sources",
  "assets",
  "asset_code_sequences",
  "asset_assignments",
  "asset_transactions",
  "approval_steps",
  "maintenance_orders",
  "stocktakes",
  "stocktake_items",
  "asset_financials",
  "attachments",
  "audit_logs",
];

async function createSnapshotBackup() {
  const pool = getPool();
  const outDir = path.resolve(process.cwd(), "backups");
  fs.mkdirSync(outDir, { recursive: true });

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const snapshot: Record<string, unknown[]> = {};

  for (const table of BACKUP_TABLES) {
    const res = await pool.query(`SELECT * FROM "${table}"`);
    snapshot[table] = res.rows;
  }

  const payload = JSON.stringify(
    {
      createdAt: new Date().toISOString(),
      tables: Object.fromEntries(
        Object.entries(snapshot).map(([k, v]) => [k, v.length]),
      ),
      data: snapshot,
    },
    null,
    2,
  );

  const filePath = path.join(outDir, `simaset-snapshot-${timestamp}.json`);
  fs.writeFileSync(filePath, payload, "utf8");
  const sha256 = crypto.createHash("sha256").update(payload).digest("hex");

  console.log(`PASS: Logical snapshot written to ${path.relative(process.cwd(), filePath)}`);
  console.log(`SHA-256: ${sha256}`);
  await pool.end();
}

createSnapshotBackup().catch((err) => {
  console.error("BACKUP FAILED:", err);
  process.exit(1);
});
