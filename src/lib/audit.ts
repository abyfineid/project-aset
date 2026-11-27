import { getDb } from "@/db";
import { auditLogs } from "@/db/schema";

export interface AuditEntryInput {
  actorId: string | null;
  actorRole?: string | null;
  action: string;
  entityType: string;
  entityId: string;
  beforeJson?: unknown;
  afterJson?: unknown;
  reason?: string | null;
  requestId?: string | null;
  sourceIp?: string | null;
}

export async function writeAuditLog(
  entry: AuditEntryInput,
  tx?: Parameters<Parameters<ReturnType<typeof getDb>["transaction"]>[0]>[0],
) {
  const executor = tx ?? getDb();
  await executor.insert(auditLogs).values({
    actorId: entry.actorId,
    actorRole: entry.actorRole ?? null,
    action: entry.action,
    entityType: entry.entityType,
    entityId: entry.entityId,
    beforeJson: entry.beforeJson ?? null,
    afterJson: entry.afterJson ?? null,
    reason: entry.reason ?? null,
    requestId: entry.requestId ?? null,
    sourceIp: entry.sourceIp ?? null,
  });
}
