import { describe, expect, it } from "vitest";
import { buildAssetCodePrefix, formatAssetCode } from "@/lib/asset-code";

describe("Asset Code Generator Format", () => {
  it("membentuk prefix stabil tanpa nama unit", () => {
    expect(buildAssetCodePrefix("elk", 2026)).toBe("UGH-ELK-2026");
    expect(buildAssetCodePrefix("lab-komp", 2026)).toBe("UGH-LABKOMP-2026");
  });

  it("memformat nomor urut 6 digit dengan zero-padding", () => {
    expect(formatAssetCode("UGH-ELK-2026", 1)).toBe("UGH-ELK-2026-000001");
    expect(formatAssetCode("UGH-ELK-2026", 123)).toBe("UGH-ELK-2026-000123");
  });

  it("menolak kategori kosong atau tahun tidak valid", () => {
    expect(() => buildAssetCodePrefix("---", 2026)).toThrow();
    expect(() => buildAssetCodePrefix("ELK", 1800)).toThrow();
    expect(() => formatAssetCode("UGH-ELK-2026", 0)).toThrow();
  });
});
