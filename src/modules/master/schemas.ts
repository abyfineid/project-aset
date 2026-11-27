import { z } from "zod";
import { SYSTEM_ROLES } from "@/db/schema/auth";

export const CreateOrgUnitSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, "Kode unit minimal 2 karakter")
    .max(50)
    .regex(/^[A-Za-z0-9_-]+$/, "Kode hanya boleh huruf, angka, '-' atau '_'"),
  name: z.string().trim().min(2, "Nama unit minimal 2 karakter").max(200),
  unitType: z.enum(["UNIVERSITAS", "FAKULTAS", "BIRO", "LEMBAGA", "PRODI", "UNIT"]),
  parentId: z.string().uuid().optional().or(z.literal("")),
});

export const CreateLocationSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, "Kode lokasi minimal 2 karakter")
    .max(60)
    .regex(/^[A-Za-z0-9_-]+$/, "Kode hanya boleh huruf, angka, '-' atau '_'"),
  name: z.string().trim().min(2, "Nama lokasi minimal 2 karakter").max(200),
  campus: z.string().trim().min(2, "Nama kampus wajib diisi").max(100),
  building: z.string().trim().max(100).optional().or(z.literal("")),
  floor: z.string().trim().max(30).optional().or(z.literal("")),
  room: z.string().trim().max(100).optional().or(z.literal("")),
  locationType: z.enum(["CAMPUS", "BUILDING", "FLOOR", "ROOM", "WAREHOUSE"]),
  orgUnitId: z.string().uuid().optional().or(z.literal("")),
});

export const CreateCategorySchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, "Kode kategori minimal 2 karakter")
    .max(40)
    .regex(/^[A-Za-z0-9_-]+$/, "Kode hanya boleh huruf, angka, '-' atau '_'"),
  name: z.string().trim().min(2, "Nama kategori minimal 2 karakter").max(150),
  measurementUnit: z.string().trim().min(1).max(30).default("UNIT"),
  isCapitalizable: z.boolean().default(true),
  defaultUsefulLifeMonths: z.coerce.number().int().min(1).max(600).optional().nullable(),
});

export const CreateVendorSchema = z.object({
  code: z.string().trim().min(2).max(50),
  name: z.string().trim().min(2).max(200),
  contactName: z.string().trim().max(150).optional().or(z.literal("")),
  phone: z.string().trim().max(50).optional().or(z.literal("")),
  email: z.string().trim().email("Email vendor tidak valid").optional().or(z.literal("")),
  address: z.string().trim().max(500).optional().or(z.literal("")),
});

export const CreateFundingSourceSchema = z.object({
  code: z.string().trim().min(2).max(50),
  name: z.string().trim().min(2).max(150),
  fiscalYear: z.coerce.number().int().min(2000).max(2100).optional().nullable(),
  description: z.string().trim().max(500).optional().or(z.literal("")),
});

export const CreateUserWithRoleSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(120),
  email: z.string().trim().email("Format email tidak valid"),
  password: z.string().min(8, "Kata sandi minimal 8 karakter").max(128),
  role: z.enum(SYSTEM_ROLES),
  orgUnitId: z.string().uuid().optional().or(z.literal("")),
  locationId: z.string().uuid().optional().or(z.literal("")),
});

export const AssignRoleSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(SYSTEM_ROLES),
  orgUnitId: z.string().uuid().optional().or(z.literal("")),
  locationId: z.string().uuid().optional().or(z.literal("")),
});
