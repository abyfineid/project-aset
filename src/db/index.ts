import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

function buildPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  const isLocal =
    !connectionString ||
    connectionString.includes("localhost") ||
    connectionString.includes("127.0.0.1");

  const pool = new Pool({
    connectionString: connectionString ?? "",
    // Keep pool compact for Fluid Compute / PgBouncer port 6432
    max: 5,
    idleTimeoutMillis: 20_000,
    connectionTimeoutMillis: 10_000,
    ssl: isLocal ? undefined : { rejectUnauthorized: false },
  });

  attachDatabasePool(pool);
  return pool;
}

const globalForDb = globalThis as unknown as {
  __simasetPool?: Pool;
};

export function getPool(): Pool {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured.");
  }
  if (!globalForDb.__simasetPool) {
    globalForDb.__simasetPool = buildPool();
  }
  return globalForDb.__simasetPool;
}

export function getDb() {
  return drizzle(getPool(), { schema });
}
