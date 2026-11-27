import { z } from "zod";

export const CreateStocktakeSchema = z.object({
  title: z.string().trim().min(3, "Judul sesi opname minimal 3 karakter").max(200),
  periodStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  periodEnd: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  scopeUnitId: z.string().uuid().optional().or(z.literal("")),
  scopeLocationId: z.string().uuid().optional().or(z.literal("")),
});

export const RecordStocktakeScanSchema = z.object({
  stocktakeId: z.string().uuid(),
  scannedCode: z.string().trim().min(2, "Kode aset/QR wajib diisi").max(80),
  observedLocationId: z.string().uuid().optional().or(z.literal("")),
  observedCondition: z.enum(["BAIK", "RUSAK_RINGAN", "RUSAK_BERAT"]).default("BAIK"),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
});
