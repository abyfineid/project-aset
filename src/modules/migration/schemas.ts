import { z } from "zod";

export const MigrationRowSchema = z.object({
  legacy_code: z.string().trim().min(1, "legacy_code wajib diisi").max(100),
  asset_name: z.string().trim().min(2, "asset_name minimal 2 karakter").max(200),
  category_code: z.string().trim().min(1, "category_code wajib diisi").max(40),
  serial_number: z.string().trim().max(120).optional().default(""),
  brand: z.string().trim().max(100).optional().default(""),
  model: z.string().trim().max(100).optional().default(""),
  specification: z.string().trim().max(2000).optional().default(""),
  acquisition_date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "acquisition_date harus format YYYY-MM-DD"),
  acquisition_method: z
    .enum(["PEMBELIAN", "HIBAH", "TRANSFER", "LAINNYA"])
    .default("PEMBELIAN"),
  acquisition_cost: z.coerce
    .number()
    .min(0, "acquisition_cost tidak boleh negatif")
    .default(0),
  condition_code: z
    .enum(["BAIK", "RUSAK_RINGAN", "RUSAK_BERAT"])
    .default("BAIK"),
  unit_code: z.string().trim().max(50).optional().default(""),
  location_code: z.string().trim().max(60).optional().default(""),
  notes: z.string().trim().max(500).optional().default(""),
});

export type MigrationRowInput = z.infer<typeof MigrationRowSchema>;
