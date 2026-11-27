import { describe, expect, it } from "vitest";
import {
  canAccessScope,
  canApproveTransaction,
  hasActionPermission,
  type RoleScope,
} from "@/lib/rbac";

describe("RBAC 8 Peran & Scope Unit/Lokasi", () => {
  const unitA = "11111111-1111-1111-1111-111111111111";
  const unitB = "22222222-2222-2222-2222-222222222222";
  const locA = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
  const locB = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";

  it("membatasi Petugas Unit hanya pada unit miliknya", () => {
    const roles: RoleScope[] = [
      { role: "PETUGAS_UNIT", orgUnitId: unitA, locationId: null, isActive: true },
    ];

    expect(canAccessScope(roles, "asset:read", { orgUnitId: unitA, locationId: locA })).toBe(true);
    expect(canAccessScope(roles, "asset:read", { orgUnitId: unitB, locationId: locB })).toBe(false);
    expect(hasActionPermission(roles, "tx:approve")).toBe(false);
  });

  it("memastikan Auditor hanya read-only dan tidak bisa melakukan transaksi", () => {
    const roles: RoleScope[] = [
      { role: "AUDITOR", orgUnitId: null, locationId: null, isActive: true },
    ];

    expect(hasActionPermission(roles, "asset:read")).toBe(true);
    expect(hasActionPermission(roles, "audit:read")).toBe(true);
    expect(hasActionPermission(roles, "asset:register")).toBe(false);
    expect(hasActionPermission(roles, "tx:approve")).toBe(false);
    expect(hasActionPermission(roles, "disposal:approve")).toBe(false);
  });

  it("mengizinkan Pengguna Peminjam mengajukan pinjaman tetapi tidak mengubah aset", () => {
    const roles: RoleScope[] = [
      { role: "PENGGUNA_PEMINJAM", orgUnitId: unitA, locationId: null, isActive: true },
    ];

    expect(canAccessScope(roles, "loan:request", { orgUnitId: unitA })).toBe(true);
    expect(hasActionPermission(roles, "asset:register")).toBe(false);
    expect(hasActionPermission(roles, "tx:process")).toBe(false);
  });

  it("memisahkan Admin Sistem dari kewenangan menyetujui transaksi aset", () => {
    const roles: RoleScope[] = [
      { role: "ADMIN_SISTEM", orgUnitId: null, locationId: null, isActive: true },
    ];

    expect(hasActionPermission(roles, "master:manage")).toBe(true);
    expect(hasActionPermission(roles, "tx:approve")).toBe(false);
    expect(hasActionPermission(roles, "disposal:approve")).toBe(false);
  });

  it("menolak penyetujuan transaksi oleh pengusul transaksi yang sama (segregation of duties)", () => {
    const roles: RoleScope[] = [
      { role: "PIMPINAN", orgUnitId: null, locationId: null, isActive: true },
    ];

    expect(canApproveTransaction(roles, "user-1", "user-1", "tx:approve")).toBe(false);
    expect(canApproveTransaction(roles, "user-2", "user-1", "tx:approve")).toBe(true);
  });

  it("menolak akses bila role assignment tidak aktif", () => {
    const roles: RoleScope[] = [
      { role: "PENGELOLA_ASET", orgUnitId: null, locationId: null, isActive: false },
    ];

    expect(hasActionPermission(roles, "asset:register")).toBe(false);
  });
});
