import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedContext } from "@/lib/auth-session";
import { hasActionPermission } from "@/lib/rbac";
import {
  ALLOWED_ATTACHMENT_MIME_TYPES,
  buildSafeAttachmentPath,
  MAX_ATTACHMENT_BYTES,
} from "@/lib/storage";

const ClientPayloadSchema = z.object({
  entityType: z.enum(["ASSET", "TRANSACTION", "MAINTENANCE", "STOCKTAKE"]),
  entityId: z.string().uuid(),
  documentType: z.enum([
    "PHOTO",
    "INVOICE",
    "BAST",
    "WARRANTY",
    "CONTRACT",
    "HIBAH",
    "OTHER",
  ]),
});

export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json()) as HandleUploadBody;

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const ctx = await getAuthenticatedContext();
        if (!ctx) {
          throw new Error("Unauthorized");
        }
        if (
          !hasActionPermission(ctx.roles, "asset:register") &&
          !hasActionPermission(ctx.roles, "tx:request") &&
          !hasActionPermission(ctx.roles, "maintenance:execute")
        ) {
          throw new Error("Forbidden");
        }

        const parsed = ClientPayloadSchema.safeParse(
          clientPayload ? JSON.parse(clientPayload) : null,
        );
        if (!parsed.success) {
          throw new Error("Invalid attachment metadata");
        }

        const expectedPrefix = `attachments/${parsed.data.entityType.toLowerCase()}/${parsed.data.entityId}/`;
        const sanitized = buildSafeAttachmentPath(
          parsed.data.entityType,
          parsed.data.entityId,
          pathname,
        );
        if (!sanitized.startsWith(expectedPrefix)) {
          throw new Error("Pathname mismatch");
        }

        return {
          allowedContentTypes: [...ALLOWED_ATTACHMENT_MIME_TYPES],
          maximumSizeInBytes: MAX_ATTACHMENT_BYTES,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({
            userId: ctx.userId,
            ...parsed.data,
          }),
        };
      },
      onUploadCompleted: async () => {
        // Metadata persistence is finalized explicitly by domain action with SHA-256 verification.
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed";
    const status = message === "Unauthorized" ? 401 : message === "Forbidden" ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
