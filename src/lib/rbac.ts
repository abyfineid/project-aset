import type { SystemRole } from "@/db/schema/auth";

export type ResourceAction =
  | "master:manage"
  | "master:read"
  | "asset:register"
  | "asset:read"
  | "asset:read_financial"
  | "asset:manage_financial"
  | "tx:request"
  | "tx:process"
  | "tx:approve"
  | "loan:request"
  | "maintenance:request"
  | "maintenance:execute"
  | "stocktake:manage"
  | "stocktake:verify"
  | "disposal:propose"
  | "disposal:approve"
  | "audit:read"
  | "export:data";

const ROLE_PERMISSIONS: Record<SystemRole, ReadonlySet<ResourceAction>> = {
  ADMIN_SISTEM: new Set<ResourceAction>([
    "master:manage",
    "master:read",
    "asset:read",
    "audit:read",
  ]),
  PENGELOLA_ASET: new Set<ResourceAction>([
    "master:read",
    "asset:register",
    "asset:read",
    "tx:request",
    "tx:process",
    "maintenance:request",
    "stocktake:manage",
    "stocktake:verify",
    "disposal:propose",
    "audit:read",
    "export:data",
  ]),
  PETUGAS_UNIT: new Set<ResourceAction>([
    "master:read",
    "asset:read",
    "tx:request",
    "loan:request",
    "maintenance:request",
    "stocktake:verify",
    "disposal:propose",
    "export:data",
  ]),
  KEUANGAN: new Set<ResourceAction>([
    "master:read",
    "asset:read",
    "asset:read_financial",
    "asset:manage_financial",
    "audit:read",
    "export:data",
  ]),
  PIMPINAN: new Set<ResourceAction>([
    "master:read",
    "asset:read",
    "asset:read_financial",
    "tx:approve",
    "disposal:approve",
    "audit:read",
    "export:data",
  ]),
  AUDITOR: new Set<ResourceAction>([
    "master:read",
    "asset:read",
    "asset:read_financial",
    "audit:read",
    "export:data",
  ]),
  TEKNISI: new Set<ResourceAction>([
    "master:read",
    "asset:read",
    "maintenance:execute",
  ]),
  PENGGUNA_PEMINJAM: new Set<ResourceAction>([
    "asset:read",
    "loan:request",
  ]),
};

export interface RoleScope {
  role: SystemRole;
  orgUnitId: string | null;
  locationId: string | null;
  isActive: boolean;
}

const GLOBAL_SCOPE_ROLES = new Set<SystemRole>([
  "ADMIN_SISTEM",
  "PENGELOLA_ASET",
  "KEUANGAN",
  "PIMPINAN",
  "AUDITOR",
]);

export function hasActionPermission(
  assignments: readonly RoleScope[],
  action: ResourceAction,
): boolean {
  return assignments.some(
    (item) => item.isActive && ROLE_PERMISSIONS[item.role]?.has(action),
  );
}

export function canAccessScope(
  assignments: readonly RoleScope[],
  action: ResourceAction,
  target: { orgUnitId?: string | null; locationId?: string | null },
): boolean {
  return assignments.some((item) => {
    if (!item.isActive) return false;
    if (!ROLE_PERMISSIONS[item.role]?.has(action)) return false;
    if (GLOBAL_SCOPE_ROLES.has(item.role) && !item.orgUnitId && !item.locationId) {
      return true;
    }
    if (item.orgUnitId && target.orgUnitId !== item.orgUnitId) {
      return false;
    }
    if (item.locationId && target.locationId !== item.locationId) {
      return false;
    }
    return Boolean(item.orgUnitId || item.locationId || GLOBAL_SCOPE_ROLES.has(item.role));
  });
}

/**
 * Segregation of duties: requester of a transaction cannot approve their own transaction.
 */
export function canApproveTransaction(
  assignments: readonly RoleScope[],
  actorUserId: string,
  requesterUserId: string,
  action: "tx:approve" | "disposal:approve",
): boolean {
  if (actorUserId === requesterUserId) return false;
  return hasActionPermission(assignments, action);
}
