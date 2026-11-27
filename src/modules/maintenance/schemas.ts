import { z } from "zod";

export const CreateMaintenanceOrderSchema = z.object({
  assetId: z.string().uuid("Aset wajib dipilih"),
  urgency: z.enum(["LOW", "NORMAL", "HIGH", "CRITICAL"]).default("NORMAL"),
  symptom: z.string().trim().min(5, "Gejala kerusakan minimal 5 karakter").max(1000),
});

export const StartMaintenanceSchema = z.object({
  maintenanceId: z.string().uuid(),
  vendorId: z.string().uuid().optional().or(z.literal("")),
});

export const CompleteMaintenanceSchema = z.object({
  maintenanceId: z.string().uuid(),
  diagnosis: z.string().trim().min(3, "Diagnosis wajib diisi").max(1000),
  actionTaken: z.string().trim().min(3, "Tindakan perbaikan wajib diisi").max(1000),
  replacedParts: z.string().trim().max(500).optional().or(z.literal("")),
  cost: z.coerce.number().min(0).default(0),
  testResult: z.string().trim().min(2, "Hasil uji wajib diisi").max(500),
  recommendation: z.string().trim().max(500).optional().or(z.literal("")),
  finalAssetStatus: z.enum(["TERSEDIA", "DIGUNAKAN", "RUSAK"]).default("DIGUNAKAN"),
});
