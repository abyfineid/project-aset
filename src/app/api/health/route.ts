import { NextResponse } from "next/server";
import { getPool } from "@/db";

export async function GET() {
  const startedAt = Date.now();
  try {
    const pool = getPool();
    await pool.query("SELECT 1");
    return NextResponse.json(
      {
        status: "ok",
        database: "connected",
        latencyMs: Date.now() - startedAt,
        timestamp: new Date().toISOString(),
      },
      { status: 200 },
    );
  } catch {
    return NextResponse.json(
      {
        status: "degraded",
        database: "unavailable",
        latencyMs: Date.now() - startedAt,
        timestamp: new Date().toISOString(),
      },
      { status: 503 },
    );
  }
}
