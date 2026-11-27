import path from "node:path";

export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_ATTACHMENT_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

const ALLOWED_MIME_SET = new Set<string>(ALLOWED_ATTACHMENT_MIME_TYPES);

export function isAllowedMimeType(mimeType: string): boolean {
  return ALLOWED_MIME_SET.has(mimeType.toLowerCase());
}

/**
 * Normalizes upload pathnames to prevent path traversal or unsafe characters.
 */
export function buildSafeAttachmentPath(
  entityType: string,
  entityId: string,
  originalFilename: string,
): string {
  const safeEntityType = entityType.toLowerCase().replace(/[^a-z0-9_-]/g, "");
  const safeEntityId = entityId.replace(/[^a-zA-Z0-9_-]/g, "");
  const baseName = path.basename(originalFilename).replace(/[^a-zA-Z0-9._-]/g, "_");

  if (!safeEntityType || !safeEntityId || !baseName || baseName.startsWith(".")) {
    throw new Error("Invalid attachment pathname metadata.");
  }

  return `attachments/${safeEntityType}/${safeEntityId}/${baseName}`;
}
