"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAuthenticatedContext } from "@/lib/auth-session";
import { recordAttachmentMetadata, registerAsset } from "@/modules/assets/service";

export interface AssetActionState {
  error?: string;
}

export async function registerAssetAction(
  _prev: AssetActionState,
  formData: FormData,
): Promise<AssetActionState> {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return { error: "Sesi berakhir. Silakan masuk kembali." };

  let createdAssetId = "";
  try {
    const asset = await registerAsset(ctx, {
      assetName: formData.get("assetName"),
      categoryId: formData.get("categoryId"),
      serialNumber: formData.get("serialNumber"),
      legacyCode: formData.get("legacyCode"),
      brand: formData.get("brand"),
      model: formData.get("model"),
      specification: formData.get("specification"),
      acquisitionDate: formData.get("acquisitionDate"),
      acquisitionMethod: formData.get("acquisitionMethod"),
      vendorId: formData.get("vendorId"),
      fundingSourceId: formData.get("fundingSourceId"),
      purchaseDocNo: formData.get("purchaseDocNo"),
      acquisitionCost: formData.get("acquisitionCost") || 0,
      conditionCode: formData.get("conditionCode"),
      initialStatus: formData.get("initialStatus"),
      currentUnitId: formData.get("currentUnitId"),
      currentLocationId: formData.get("currentLocationId"),
      custodianUserId: formData.get("custodianUserId"),
      warrantyEndDate: formData.get("warrantyEndDate"),
      isGroupAsset: formData.get("isGroupAsset") === "on",
      reason: formData.get("reason") || "Registrasi awal aset",
    });
    createdAssetId = asset.assetId;
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Gagal meregistrasi aset." };
  }

  revalidatePath("/assets");
  revalidatePath("/dashboard");
  redirect(`/assets/${createdAssetId}`);
}

export async function recordAttachmentAction(input: {
  entityType: "ASSET" | "TRANSACTION" | "MAINTENANCE" | "STOCKTAKE";
  entityId: string;
  documentType: "PHOTO" | "INVOICE" | "BAST" | "WARRANTY" | "CONTRACT" | "HIBAH" | "OTHER";
  fileName: string;
  mimeType: string;
  fileSize: number;
  sha256Checksum: string;
  blobPathname: string;
}) {
  const ctx = await getAuthenticatedContext();
  if (!ctx) throw new Error("Unauthorized");

  const created = await recordAttachmentMetadata(ctx, input);
  if (input.entityType === "ASSET") {
    revalidatePath(`/assets/${input.entityId}`);
  }
  return created;
}
