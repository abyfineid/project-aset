"use server";

import { revalidatePath } from "next/cache";
import { getAuthenticatedContext } from "@/lib/auth-session";
import {
  assignRoleToUser,
  createUserWithRole,
  toggleUserActiveStatus,
} from "@/modules/master/service";

export interface AdminActionState {
  ok?: boolean;
  message?: string;
  error?: string;
}

export async function createUserAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return { error: "Sesi berakhir. Silakan login kembali." };

  try {
    await createUserWithRole(ctx, {
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
      role: formData.get("role"),
      orgUnitId: formData.get("orgUnitId"),
      locationId: formData.get("locationId"),
    });
    revalidatePath("/admin/users");
    return { ok: true, message: "Pengguna dan peran berhasil dibuat." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Gagal membuat pengguna." };
  }
}

export async function assignRoleAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return { error: "Sesi berakhir. Silakan login kembali." };

  try {
    await assignRoleToUser(ctx, {
      userId: formData.get("userId"),
      role: formData.get("role"),
      orgUnitId: formData.get("orgUnitId"),
      locationId: formData.get("locationId"),
    });
    revalidatePath("/admin/users");
    return { ok: true, message: "Peran tambahan berhasil ditetapkan." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Gagal menetapkan peran." };
  }
}

export async function toggleUserActiveAction(formData: FormData): Promise<void> {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return;
  const userId = String(formData.get("userId") ?? "");
  const nextActive = formData.get("nextActive") === "true";
  await toggleUserActiveStatus(ctx, userId, nextActive);
  revalidatePath("/admin/users");
}
