import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { userRoleAssignments } from "@/db/schema";
import { writeAuditLog } from "@/lib/audit";
import { auth } from "@/lib/auth";

export const InitialAdminSetupSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(120),
  email: z.string().trim().email("Email tidak valid"),
  password: z.string().min(8, "Kata sandi minimal 8 karakter").max(128),
});

export async function hasActiveSystemAdmin(): Promise<boolean> {
  const db = getDb();
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(userRoleAssignments)
    .where(
      and(
        eq(userRoleAssignments.role, "ADMIN_SISTEM"),
        eq(userRoleAssignments.isActive, true),
      ),
    );
  return (row?.count ?? 0) > 0;
}

export async function bootstrapInitialAdmin(rawInput: unknown) {
  const alreadyInitialized = await hasActiveSystemAdmin();
  if (alreadyInitialized) {
    throw new Error("Setup awal sudah dikunci karena Admin Sistem sudah terdaftar.");
  }

  const parsed = InitialAdminSetupSchema.parse(rawInput);

  const created = await auth.api.signUpEmail({
    body: {
      name: parsed.name,
      email: parsed.email,
      password: parsed.password,
    },
  });

  if (!created?.user?.id) {
    throw new Error("Gagal membuat akun Admin awal.");
  }

  const db = getDb();
  await db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ count: sql<number>`count(*)::int` })
      .from(userRoleAssignments)
      .where(
        and(
          eq(userRoleAssignments.role, "ADMIN_SISTEM"),
          eq(userRoleAssignments.isActive, true),
        ),
      );

    if ((existing?.count ?? 0) > 0) {
      throw new Error("Setup awal sudah dikunci.");
    }

    await tx.insert(userRoleAssignments).values([
      {
        userId: created.user.id,
        role: "ADMIN_SISTEM",
        assignedBy: created.user.id,
      },
      {
        userId: created.user.id,
        role: "PENGELOLA_ASET",
        assignedBy: created.user.id,
      },
    ]);

    await writeAuditLog(
      {
        actorId: created.user.id,
        actorRole: "ADMIN_SISTEM",
        action: "INITIAL_ADMIN_BOOTSTRAPPED",
        entityType: "user",
        entityId: created.user.id,
        afterJson: {
          email: created.user.email,
          roles: ["ADMIN_SISTEM", "PENGELOLA_ASET"],
        },
        reason: "Initial system bootstrap",
      },
      tx,
    );
  });

  return created.user;
}
