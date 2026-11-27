import "server-only";
import { asc, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  assetCategories,
  fundingSources,
  locations,
  orgUnits,
  user,
  userRoleAssignments,
  vendors,
} from "@/db/schema";
import { writeAuditLog } from "@/lib/audit";
import { auth } from "@/lib/auth";
import type { AuthenticatedContext } from "@/lib/auth-session";
import { hasActionPermission } from "@/lib/rbac";
import {
  AssignRoleSchema,
  CreateCategorySchema,
  CreateFundingSourceSchema,
  CreateLocationSchema,
  CreateOrgUnitSchema,
  CreateUserWithRoleSchema,
  CreateVendorSchema,
} from "./schemas";

function requireMasterManage(ctx: AuthenticatedContext) {
  if (!hasActionPermission(ctx.roles, "master:manage")) {
    throw new Error("Forbidden: hanya Admin Sistem yang berwenang mengelola data master.");
  }
}

export async function listMasterData(ctx: AuthenticatedContext) {
  if (!hasActionPermission(ctx.roles, "master:read")) {
    throw new Error("Forbidden");
  }
  const db = getDb();
  const [units, locs, categories, vendorList, fundingList] = await Promise.all([
    db.select().from(orgUnits).orderBy(asc(orgUnits.code)),
    db.select().from(locations).orderBy(asc(locations.code)),
    db.select().from(assetCategories).orderBy(asc(assetCategories.code)),
    db.select().from(vendors).orderBy(asc(vendors.code)),
    db.select().from(fundingSources).orderBy(asc(fundingSources.code)),
  ]);

  return { units, locs, categories, vendors: vendorList, fundingSources: fundingList };
}

export async function createOrgUnit(ctx: AuthenticatedContext, rawInput: unknown) {
  requireMasterManage(ctx);
  const parsed = CreateOrgUnitSchema.parse(rawInput);
  const db = getDb();

  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(orgUnits)
      .values({
        code: parsed.code.toUpperCase(),
        name: parsed.name,
        unitType: parsed.unitType,
        parentId: parsed.parentId || null,
      })
      .returning();

    await writeAuditLog(
      {
        actorId: ctx.userId,
        actorRole: "ADMIN_SISTEM",
        action: "MASTER_ORG_UNIT_CREATED",
        entityType: "org_units",
        entityId: created.id,
        afterJson: created,
      },
      tx,
    );
    return created;
  });
}

export async function createLocation(ctx: AuthenticatedContext, rawInput: unknown) {
  requireMasterManage(ctx);
  const parsed = CreateLocationSchema.parse(rawInput);
  const db = getDb();

  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(locations)
      .values({
        code: parsed.code.toUpperCase(),
        name: parsed.name,
        campus: parsed.campus,
        building: parsed.building || null,
        floor: parsed.floor || null,
        room: parsed.room || null,
        locationType: parsed.locationType,
        orgUnitId: parsed.orgUnitId || null,
      })
      .returning();

    await writeAuditLog(
      {
        actorId: ctx.userId,
        actorRole: "ADMIN_SISTEM",
        action: "MASTER_LOCATION_CREATED",
        entityType: "locations",
        entityId: created.id,
        afterJson: created,
      },
      tx,
    );
    return created;
  });
}

export async function createAssetCategory(ctx: AuthenticatedContext, rawInput: unknown) {
  requireMasterManage(ctx);
  const parsed = CreateCategorySchema.parse(rawInput);
  const db = getDb();

  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(assetCategories)
      .values({
        code: parsed.code.toUpperCase(),
        name: parsed.name,
        measurementUnit: parsed.measurementUnit,
        isCapitalizable: parsed.isCapitalizable,
        defaultUsefulLifeMonths: parsed.defaultUsefulLifeMonths ?? null,
      })
      .returning();

    await writeAuditLog(
      {
        actorId: ctx.userId,
        actorRole: "ADMIN_SISTEM",
        action: "MASTER_CATEGORY_CREATED",
        entityType: "asset_categories",
        entityId: created.id,
        afterJson: created,
      },
      tx,
    );
    return created;
  });
}

export async function createVendor(ctx: AuthenticatedContext, rawInput: unknown) {
  requireMasterManage(ctx);
  const parsed = CreateVendorSchema.parse(rawInput);
  const db = getDb();

  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(vendors)
      .values({
        code: parsed.code.toUpperCase(),
        name: parsed.name,
        contactName: parsed.contactName || null,
        phone: parsed.phone || null,
        email: parsed.email || null,
        address: parsed.address || null,
      })
      .returning();

    await writeAuditLog(
      {
        actorId: ctx.userId,
        actorRole: "ADMIN_SISTEM",
        action: "MASTER_VENDOR_CREATED",
        entityType: "vendors",
        entityId: created.id,
        afterJson: created,
      },
      tx,
    );
    return created;
  });
}

export async function createFundingSource(ctx: AuthenticatedContext, rawInput: unknown) {
  requireMasterManage(ctx);
  const parsed = CreateFundingSourceSchema.parse(rawInput);
  const db = getDb();

  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(fundingSources)
      .values({
        code: parsed.code.toUpperCase(),
        name: parsed.name,
        fiscalYear: parsed.fiscalYear ?? null,
        description: parsed.description || null,
      })
      .returning();

    await writeAuditLog(
      {
        actorId: ctx.userId,
        actorRole: "ADMIN_SISTEM",
        action: "MASTER_FUNDING_CREATED",
        entityType: "funding_sources",
        entityId: created.id,
        afterJson: created,
      },
      tx,
    );
    return created;
  });
}

export async function listUsersWithRoles(ctx: AuthenticatedContext) {
  requireMasterManage(ctx);
  const db = getDb();
  const [users, assignments, units, locs] = await Promise.all([
    db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        isActive: user.isActive,
        createdAt: user.createdAt,
      })
      .from(user)
      .orderBy(desc(user.createdAt)),
    db.select().from(userRoleAssignments),
    db.select().from(orgUnits).orderBy(asc(orgUnits.code)),
    db.select().from(locations).orderBy(asc(locations.code)),
  ]);

  return { users, assignments, units, locs };
}

export async function createUserWithRole(ctx: AuthenticatedContext, rawInput: unknown) {
  requireMasterManage(ctx);
  const parsed = CreateUserWithRoleSchema.parse(rawInput);

  const created = await auth.api.signUpEmail({
    body: {
      name: parsed.name,
      email: parsed.email,
      password: parsed.password,
    },
  });

  if (!created?.user?.id) {
    throw new Error("Gagal membuat akun pengguna baru.");
  }

  const db = getDb();
  await db.transaction(async (tx) => {
    const [assignment] = await tx
      .insert(userRoleAssignments)
      .values({
        userId: created.user.id,
        role: parsed.role,
        orgUnitId: parsed.orgUnitId || null,
        locationId: parsed.locationId || null,
        assignedBy: ctx.userId,
      })
      .returning();

    await writeAuditLog(
      {
        actorId: ctx.userId,
        actorRole: "ADMIN_SISTEM",
        action: "USER_CREATED_AND_ROLE_ASSIGNED",
        entityType: "user",
        entityId: created.user.id,
        afterJson: {
          userId: created.user.id,
          email: created.user.email,
          role: assignment.role,
          orgUnitId: assignment.orgUnitId,
          locationId: assignment.locationId,
        },
      },
      tx,
    );
  });

  return created.user;
}

export async function assignRoleToUser(ctx: AuthenticatedContext, rawInput: unknown) {
  requireMasterManage(ctx);
  const parsed = AssignRoleSchema.parse(rawInput);
  const db = getDb();

  return db.transaction(async (tx) => {
    const [assignment] = await tx
      .insert(userRoleAssignments)
      .values({
        userId: parsed.userId,
        role: parsed.role,
        orgUnitId: parsed.orgUnitId || null,
        locationId: parsed.locationId || null,
        assignedBy: ctx.userId,
      })
      .returning();

    await writeAuditLog(
      {
        actorId: ctx.userId,
        actorRole: "ADMIN_SISTEM",
        action: "USER_ROLE_ASSIGNED",
        entityType: "user_role_assignments",
        entityId: assignment.id,
        afterJson: assignment,
      },
      tx,
    );
    return assignment;
  });
}

export async function toggleUserActiveStatus(
  ctx: AuthenticatedContext,
  targetUserId: string,
  nextActive: boolean,
) {
  requireMasterManage(ctx);
  if (ctx.userId === targetUserId && !nextActive) {
    throw new Error("Admin tidak dapat menonaktifkan akun dirinya sendiri.");
  }
  const db = getDb();

  return db.transaction(async (tx) => {
    const [before] = await tx
      .select({ id: user.id, isActive: user.isActive })
      .from(user)
      .where(eq(user.id, targetUserId))
      .limit(1);

    if (!before) {
      throw new Error("Pengguna tidak ditemukan.");
    }

    const [updated] = await tx
      .update(user)
      .set({ isActive: nextActive, updatedAt: new Date() })
      .where(eq(user.id, targetUserId))
      .returning({ id: user.id, isActive: user.isActive });

    await writeAuditLog(
      {
        actorId: ctx.userId,
        actorRole: "ADMIN_SISTEM",
        action: nextActive ? "USER_ACTIVATED" : "USER_DEACTIVATED",
        entityType: "user",
        entityId: targetUserId,
        beforeJson: before,
        afterJson: updated,
      },
      tx,
    );
    return updated;
  });
}
