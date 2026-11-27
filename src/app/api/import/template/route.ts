import { NextResponse } from "next/server";
import { getAuthenticatedContext } from "@/lib/auth-session";
import { hasActionPermission } from "@/lib/rbac";
import { buildMigrationTemplateCsv } from "@/modules/migration/csv-parser";

export async function GET() {
  const ctx = await getAuthenticatedContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasActionPermission(ctx.roles, "asset:register")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const csv = buildMigrationTemplateCsv();
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="template-impor-aset-unugha.csv"',
      "Cache-Control": "private, no-store",
    },
  });
}
