import { describe, expect, it } from "vitest";
import { buildMigrationTemplateCsv, parseCsvRecords } from "@/modules/migration/csv-parser";
import { MigrationRowSchema } from "@/modules/migration/schemas";

describe("Migration CSV Parser & Row Validation", () => {
  it("mem-parse template CSV resmi dengan UTF-8 BOM dan tanda kutip", () => {
    const template = buildMigrationTemplateCsv();
    const { headers, rows } = parseCsvRecords(template);

    expect(headers).toContain("legacy_code");
    expect(headers).toContain("category_code");
    expect(rows).toHaveLength(1);
    expect(rows[0].legacy_code).toBe("INV-LAMA-2024-001");
    expect(rows[0].specification).toBe("Core i5, RAM 16GB, SSD 512GB");
  });

  it("memvalidasi baris migrasi valid dan menolak tanggal atau biaya tidak valid", () => {
    const { rows } = parseCsvRecords(buildMigrationTemplateCsv());
    expect(MigrationRowSchema.safeParse(rows[0]).success).toBe(true);

    const badDate = MigrationRowSchema.safeParse({
      ...rows[0],
      acquisition_date: "15/08/2024",
    });
    expect(badDate.success).toBe(false);

    const badCost = MigrationRowSchema.safeParse({
      ...rows[0],
      acquisition_cost: -1000,
    });
    expect(badCost.success).toBe(false);
  });
});
