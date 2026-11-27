"use server";

import { revalidatePath } from "next/cache";
import { getAuthenticatedContext } from "@/lib/auth-session";
import {
  completeMaintenanceOrder,
  createMaintenanceOrder,
  startMaintenanceOrder,
} from "@/modules/maintenance/service";

export interface MaintActionState {
  ok?: boolean;
  message?: string;
  error?: string;
}

export async function createMaintenanceAction(
  _prev: MaintActionState,
  formData: FormData,
): Promise<MaintActionState> {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return { error: "Sesi berakhir. Silakan login kembali." };

  try {
    await createMaintenanceOrder(ctx, {
      assetId: formData.get("assetId"),
      urgency: formData.get("urgency"),
      symptom: formData.get("symptom"),
    });
    revalidatePath("/maintenance");
    return { ok: true, message: "Work order pemeliharaan berhasil dibuat." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Gagal membuat work order." };
  }
}

export async function startMaintenanceAction(formData: FormData): Promise<void> {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return;

  await startMaintenanceOrder(ctx, {
    maintenanceId: formData.get("maintenanceId"),
    vendorId: formData.get("vendorId") || "",
  });
  revalidatePath("/maintenance");
  revalidatePath("/assets");
}

export async function completeMaintenanceAction(formData: FormData): Promise<void> {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return;

  await completeMaintenanceOrder(ctx, {
    maintenanceId: formData.get("maintenanceId"),
    diagnosis: formData.get("diagnosis"),
    actionTaken: formData.get("actionTaken"),
    replacedParts: formData.get("replacedParts") || "",
    cost: formData.get("cost") || 0,
    testResult: formData.get("testResult"),
    recommendation: formData.get("recommendation") || "",
    finalAssetStatus: formData.get("finalAssetStatus") || "DIGUNAKAN",
  });
  revalidatePath("/maintenance");
  revalidatePath("/assets");
  revalidatePath("/dashboard");
}
