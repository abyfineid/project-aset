import { get } from "@vercel/blob";
import { eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "@/db";
import { assets, attachments } from "@/db/schema";
import { getAuthenticatedContext } from "@/lib/auth-session";
import { canAccessScope, hasActionPermission } from "@/lib/rbac";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const ctx = await getAuthenticatedContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const db = getDb();

  const [record] = await db
    .select()
    .from(attachments)
    .where(eq(attachments.attachmentId, id))
    .limit(1);

  if (!record) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (record.entityType === "ASSET") {
    const [asset] = await db
      .select({
        unitId: assets.currentUnitId,
        locationId: assets.currentLocationId,
      })
      .from(assets)
      .where(eq(assets.assetId, record.entityId))
      .limit(1);

    if (
      !asset ||
      !canAccessScope(ctx.roles, "asset:read", {
        orgUnitId: asset.unitId,
        locationId: asset.locationId,
      })
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  } else if (!hasActionPermission(ctx.roles, "asset:read")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const blobResult = await get(record.blobPathname, { access: "private" });
  if (!blobResult || blobResult.statusCode !== 200 || !blobResult.stream) {
    return NextResponse.json({ error: "Blob not found" }, { status: 404 });
  }

  return new NextResponse(blobResult.stream, {
    status: 200,
    headers: {
      "Content-Type": record.mimeType,
      "Content-Disposition": `inline; filename="${record.fileName}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
