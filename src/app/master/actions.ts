"use server";

import { revalidatePath } from "next/cache";
import { getAuthenticatedContext } from "@/lib/auth-session";
import {
  createAssetCategory,
  createFundingSource,
  createLocation,
  createOrgUnit,
  createVendor,
} from "@/modules/master/service";

export interface MasterActionState {
  ok?: boolean;
  message?: string;
  error?: string;
}

async function runMasterMutation(
  fn: (ctx: NonNullable<Awaited<ReturnType<typeof getAuthenticatedContext>>>) => Promise<unknown>,
  successMessage: string,
): Promise<MasterActionState> {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return { error: "Sesi berakhir. Silakan masuk kembali." };

  try {
    await fn(ctx);
    revalidatePath("/master");
    revalidatePath("/assets/new");
    return { ok: true, message: successMessage };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Gagal menyimpan data master." };
  }
}

export async function createOrgUnitAction(
  _prev: MasterActionState,
  formData: FormData,
): Promise<MasterActionState> {
  return runMasterMutation(
    (ctx) =>
      createOrgUnit(ctx, {
        code: formData.get("code"),
        name: formData.get("name"),
        unitType: formData.get("unitType"),
        parentId: formData.get("parentId"),
      }),
    "Unit organisasi berhasil ditambahkan.",
  );
}

export async function createLocationAction(
  _prev: MasterActionState,
  formData: FormData,
): Promise<MasterActionState> {
  return runMasterMutation(
    (ctx) =>
      createLocation(ctx, {
        code: formData.get("code"),
        name: formData.get("name"),
        campus: formData.get("campus"),
        building: formData.get("building"),
        floor: formData.get("floor"),
        room: formData.get("room"),
        locationType: formData.get("locationType"),
        orgUnitId: formData.get("orgUnitId"),
      }),
    "Lokasi berhasil ditambahkan.",
  );
}

export async function createCategoryAction(
  _prev: MasterActionState,
  formData: FormData,
): Promise<MasterActionState> {
  return runMasterMutation(
    (ctx) =>
      createAssetCategory(ctx, {
        code: formData.get("code"),
        name: formData.get("name"),
        measurementUnit: formData.get("measurementUnit") || "UNIT",
        isCapitalizable: formData.get("isCapitalizable") === "on",
        defaultUsefulLifeMonths: formData.get("defaultUsefulLifeMonths") || null,
      }),
    "Kategori aset berhasil ditambahkan.",
  );
}

export async function createVendorAction(
  _prev: MasterActionState,
  formData: FormData,
): Promise<MasterActionState> {
  return runMasterMutation(
    (ctx) =>
      createVendor(ctx, {
        code: formData.get("code"),
        name: formData.get("name"),
        contactName: formData.get("contactName"),
        phone: formData.get("phone"),
        email: formData.get("email"),
        address: formData.get("address"),
      }),
    "Vendor berhasil ditambahkan.",
  );
}

export async function createFundingSourceAction(
  _prev: MasterActionState,
  formData: FormData,
): Promise<MasterActionState> {
  return runMasterMutation(
    (ctx) =>
      createFundingSource(ctx, {
        code: formData.get("code"),
        name: formData.get("name"),
        fiscalYear: formData.get("fiscalYear") || null,
        description: formData.get("description"),
      }),
    "Sumber dana berhasil ditambahkan.",
  );
}
