import "server-only";
import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { cache } from "react";
import { getDb } from "@/db";
import { user, userRoleAssignments } from "@/db/schema";
import { auth } from "@/lib/auth";
import type { RoleScope } from "@/lib/rbac";

export interface AuthenticatedContext {
  userId: string;
  name: string;
  email: string;
  roles: RoleScope[];
}

export const getAuthenticatedContext = cache(
  async (): Promise<AuthenticatedContext | null> => {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      return null;
    }

    const db = getDb();
    const [dbUser] = await db
      .select({ id: user.id, name: user.name, email: user.email, isActive: user.isActive })
      .from(user)
      .where(eq(user.id, session.user.id))
      .limit(1);

    if (!dbUser || !dbUser.isActive) {
      return null;
    }

    const assignments = await db
      .select({
        role: userRoleAssignments.role,
        orgUnitId: userRoleAssignments.orgUnitId,
        locationId: userRoleAssignments.locationId,
        isActive: userRoleAssignments.isActive,
      })
      .from(userRoleAssignments)
      .where(
        and(
          eq(userRoleAssignments.userId, dbUser.id),
          eq(userRoleAssignments.isActive, true),
        ),
      );

    return {
      userId: dbUser.id,
      name: dbUser.name,
      email: dbUser.email,
      roles: assignments,
    };
  },
);
