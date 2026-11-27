import { describe, expect, it } from "vitest";
import { RegisterAssetSchema } from "@/modules/assets/schemas";
import { CreateOrgUnitSchema } from "@/modules/master/schemas";

describe("Master & Asset Validation Schemas", () => {
  it("menolak kode unit dengan karakter tidak aman", () => {
    const bad = CreateOrgUnitSchema.safeParse({
      code: "UNIT A!",
      name: "Unit Test",
      unitType: "UNIT",
    });
    expect(bad.success).toBe(false);
  });

  it("menerima payload registrasi aset yang lengkap", () => {
    const ok = RegisterAssetSchema.safeParse({
      assetName: "Laptop Dell Latitude",
      categoryId: "11111111-1111-4111-8111-111111111111",
      acquisitionDate: "2026-11-27",
      acquisitionMethod: "PEMBELIAN",
      acquisitionCost: 15000000,
      conditionCode: "BAIK",
      initialStatus: "TERSEDIA",
      reason: "Pengadaan lab komputer",
    });
    expect(ok.success).toBe(true);
  });

  it("menolak nilai perolehan negatif pada registrasi aset", () => {
    const bad = RegisterAssetSchema.safeParse({
      assetName: "Laptop",
      categoryId: "11111111-1111-4111-8111-111111111111",
      acquisitionDate: "2026-11-27",
      acquisitionMethod: "PEMBELIAN",
      acquisitionCost: -500,
    });
    expect(bad.success).toBe(false);
  });
});
