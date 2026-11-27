import { describe, expect, it } from "vitest";
import { buildSafeAttachmentPath, isAllowedMimeType } from "@/lib/storage";

describe("Private Attachment Validation", () => {
  it("hanya mengizinkan MIME tipe dokumen & foto yang aman", () => {
    expect(isAllowedMimeType("image/jpeg")).toBe(true);
    expect(isAllowedMimeType("application/pdf")).toBe(true);
    expect(isAllowedMimeType("text/html")).toBe(false);
    expect(isAllowedMimeType("application/x-msdownload")).toBe(false);
  });

  it("membersihkan path traversal dan karakter berbahaya pada nama file", () => {
    const safe = buildSafeAttachmentPath(
      "ASSET",
      "11111111-1111-1111-1111-111111111111",
      "../../etc/passwd?invoice.pdf",
    );
    expect(safe).toBe(
      "attachments/asset/11111111-1111-1111-1111-111111111111/passwd_invoice.pdf",
    );
  });

  it("menolak dotfile tersembunyi atau nama kosong", () => {
    expect(() =>
      buildSafeAttachmentPath("ASSET", "11111111-1111-1111-1111-111111111111", ".env"),
    ).toThrow();
  });
});
