import { describe, expect, it } from "vitest";
import { CompleteMaintenanceSchema } from "@/modules/maintenance/schemas";
import { classifyStocktakeResult } from "@/modules/stocktakes/classify";
import { CreateStocktakeSchema } from "@/modules/stocktakes/schemas";
import {
  ProposeDisposalSchema,
  ProposeLoanSchema,
  ProposeTransferSchema,
} from "@/modules/transactions/schemas";

describe("Operational Workflows Validation & Stocktake Classification", () => {
  const validUuid = "11111111-1111-4111-8111-111111111111";

  it("memvalidasi pengajuan mutasi aset beserta alasan dan tanggal efektif", () => {
    expect(
      ProposeTransferSchema.safeParse({
        assetId: validUuid,
        toUnitId: validUuid,
        toLocationId: validUuid,
        effectiveDate: "2026-11-27",
        reason: "Pemindahan ke Lab Komputer 2",
      }).success,
    ).toBe(true);

    expect(
      ProposeTransferSchema.safeParse({
        assetId: validUuid,
        toUnitId: validUuid,
        toLocationId: validUuid,
        effectiveDate: "2026-11-27",
        reason: "ok",
      }).success,
    ).toBe(false);
  });

  it("mewajibkan dueDate pada pengajuan peminjaman", () => {
    expect(
      ProposeLoanSchema.safeParse({
        assetId: validUuid,
        dueDate: "2026-12-05",
        reason: "Dipakai seminar fakultas",
      }).success,
    ).toBe(true);
    expect(
      ProposeLoanSchema.safeParse({
        assetId: validUuid,
        reason: "Dipakai seminar fakultas",
      }).success,
    ).toBe(false);
  });

  it("memvalidasi kategori penghapusan dan penyelesaian work order", () => {
    expect(
      ProposeDisposalSchema.safeParse({
        assetId: validUuid,
        effectiveDate: "2026-11-27",
        disposalCategory: "RUSAK_BERAT",
        reason: "Mainboard terbakar tidak ekonomis",
      }).success,
    ).toBe(true);

    expect(
      CompleteMaintenanceSchema.safeParse({
        maintenanceId: validUuid,
        diagnosis: "Power supply rusak",
        actionTaken: "Ganti PSU baru",
        cost: 350000,
        testResult: "Normal 24 jam",
        finalAssetStatus: "DIGUNAKAN",
      }).success,
    ).toBe(true);
  });

  it("mengklasifikasikan temuan stock opname secara akurat", () => {
    expect(
      classifyStocktakeResult({
        assetFound: false,
        expectedLocationId: null,
        observedLocationId: validUuid,
        expectedCondition: "BAIK",
        observedCondition: "BAIK",
      }),
    ).toBe("UNREGISTERED");

    expect(
      classifyStocktakeResult({
        assetFound: true,
        expectedLocationId: validUuid,
        observedLocationId: "22222222-2222-4222-8222-222222222222",
        expectedCondition: "BAIK",
        observedCondition: "BAIK",
      }),
    ).toBe("LOCATION_MISMATCH");

    expect(
      classifyStocktakeResult({
        assetFound: true,
        expectedLocationId: validUuid,
        observedLocationId: validUuid,
        expectedCondition: "BAIK",
        observedCondition: "RUSAK_RINGAN",
      }),
    ).toBe("DAMAGED");

    expect(
      classifyStocktakeResult({
        assetFound: true,
        expectedLocationId: validUuid,
        observedLocationId: validUuid,
        expectedCondition: "BAIK",
        observedCondition: "BAIK",
      }),
    ).toBe("MATCH");
  });

  it("memvalidasi pembuatan sesi stock opname", () => {
    expect(
      CreateStocktakeSchema.safeParse({
        title: "Opname Tahunan 2026",
        periodStart: "2026-12-01",
        periodEnd: "2026-12-10",
      }).success,
    ).toBe(true);
  });
});
