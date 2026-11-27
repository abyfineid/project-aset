import { z } from "zod";
import { ASSET_STATUSES } from "@/db/schema/assets";

export const RegisterAssetSchema = z.object({
  assetName: z.string().trim().min(2, "Nama aset minimal 2 karakter").max(200),
  categoryId: z.string().uuid("Kategori aset wajib dipilih"),
  typeId: z.string().uuid().optional().or(z.literal("")),
  serialNumber: z.string().trim().max(120).optional().or(z.literal("")),
  legacyCode: z.string().trim().max(100).optional().or(z.literal("")),
  brand: z.string().trim().max(100).optional().or(z.literal("")),
  model: z.string().trim().max(100).optional().or(z.literal("")),
  specification: z.string().trim().max(2000).optional().or(z.literal("")),
  acquisitionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal YYYY-MM-DD"),
  acquisitionMethod: z.enum(["PEMBELIAN", "HIBAH", "TRANSFER", "LAINNYA"]),
  vendorId: z.string().uuid().optional().or(z.literal("")),
  fundingSourceId: z.string().uuid().optional().or(z.literal("")),
  purchaseDocNo: z.string().trim().max(100).optional().or(z.literal("")),
  acquisitionCost: z.coerce.number().min(0, "Nilai perolehan tidak boleh negatif").default(0),
  conditionCode: z.enum(["BAIK", "RUSAK_RINGAN", "RUSAK_BERAT"]).default("BAIK"),
  initialStatus: z.enum(["DRAFT", "TERSEDIA", "DIGUNAKAN"]).default("TERSEDIA"),
  currentUnitId: z.string().uuid().optional().or(z.literal("")),
  currentLocationId: z.string().uuid().optional().or(z.literal("")),
  custodianUserId: z.string().trim().max(120).optional().or(z.literal("")),
  warrantyEndDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .or(z.literal("")),
  isGroupAsset: z.boolean().default(false),
  reason: z.string().trim().min(3, "Alasan registrasi wajib diisi").max(500).default("Registrasi awal aset"),
});

export const AssetSearchSchema = z.object({
  q: z.string().trim().max(120).optional(),
  categoryId: z.string().uuid().optional().or(z.literal("")),
  unitId: z.string().uuid().optional().or(z.literal("")),
  locationId: z.string().uuid().optional().or(z.literal("")),
  status: z.enum(ASSET_STATUSES).optional().or(z.literal("")),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(5).max(100).default(20),
});

export const RecordAttachmentSchema = z.object({
  entityType: z.enum(["ASSET", "TRANSACTION", "MAINTENANCE", "STOCKTAKE"]),
  entityId: z.string().uuid(),
  documentType: z.enum([
    "PHOTO",
    "INVOICE",
    "BAST",
    "WARRANTY",
    "CONTRACT",
    "HIBAH",
    "OTHER",
  ]),
  fileName: z.string().trim().min(1).max(255),
  mimeType: z.string().trim().min(1).max(120),
  fileSize: z.number().int().positive(),
  sha256Checksum: z.string().regex(/^[a-f0-9]{64}$/i, "Checksum SHA-256 tidak valid"),
  blobPathname: z.string().min(1),
});
