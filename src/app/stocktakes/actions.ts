"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAuthenticatedContext } from "@/lib/auth-session";
import {
  closeStocktakeSession,
  createStocktakeSession,
  recordStocktakeScan,
} from "@/modules/stocktakes/service";

export interface StocktakeActionState {
  ok?: boolean;
  message?: string;
  error?: string;
}

export async function createStocktakeAction(
  _prev: StocktakeActionState,
  formData: FormData,
): Promise<StocktakeActionState> {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return { error: "Sesi berakhir. Silakan login kembali." };

  let id = "";
  try {
    const created = await createStocktakeSession(ctx, {
      title: formData.get("title"),
      periodStart: formData.get("periodStart"),
      periodEnd: formData.get("periodEnd"),
      scopeUnitId: formData.get("scopeUnitId"),
      scopeLocationId: formData.get("scopeLocationId"),
    });
    id = created.stocktakeId;
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Gagal membuat sesi opname." };
  }

  revalidatePath("/stocktakes");
  redirect(`/stocktakes/${id}`);
}

export async function recordScanAction(
  _prev: StocktakeActionState,
  formData: FormData,
): Promise<StocktakeActionState> {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return { error: "Sesi berakhir." };

  const stocktakeId = String(formData.get("stocktakeId") ?? "");
  try {
    const item = await recordStocktakeScan(ctx, {
      stocktakeId,
      scannedCode: formData.get("scannedCode"),
      observedLocationId: formData.get("observedLocationId"),
      observedCondition: formData.get("observedCondition") || "BAIK",
      notes: formData.get("notes") || "",
    });
    revalidatePath(`/stocktakes/${stocktakeId}`);
    return {
      ok: true,
      message: `Tercatat: ${item.scannedCode} → ${item.resultCode}`,
    };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Gagal merekam scan." };
  }
}

export async function closeStocktakeAction(formData: FormData): Promise<void> {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return;
  const stocktakeId = String(formData.get("stocktakeId") ?? "");
  await closeStocktakeSession(ctx, stocktakeId);
  revalidatePath(`/stocktakes/${stocktakeId}`);
  revalidatePath("/stocktakes");
  revalidatePath("/assets");
}
