import { z } from "zod";

export const ProposeTransferSchema = z.object({
  assetId: z.string().uuid("Aset wajib dipilih"),
  toUnitId: z.string().uuid("Unit tujuan wajib dipilih"),
  toLocationId: z.string().uuid("Lokasi tujuan wajib dipilih"),
  toCustodianId: z.string().trim().max(120).optional().or(z.literal("")),
  effectiveDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal YYYY-MM-DD"),
  reason: z.string().trim().min(5, "Alasan mutasi minimal 5 karakter").max(500),
});

export const ProposeLoanSchema = z.object({
  assetId: z.string().uuid("Aset wajib dipilih"),
  toUnitId: z.string().uuid().optional().or(z.literal("")),
  toLocationId: z.string().uuid().optional().or(z.literal("")),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal jatuh tempo wajib diisi"),
  reason: z.string().trim().min(5, "Keperluan peminjaman minimal 5 karakter").max(500),
});

export const ReturnLoanSchema = z.object({
  transactionId: z.string().uuid(),
  returnCondition: z.enum(["BAIK", "RUSAK_RINGAN", "RUSAK_BERAT"]),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
});

export const ProposeDisposalSchema = z.object({
  assetId: z.string().uuid("Aset wajib dipilih"),
  effectiveDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal YYYY-MM-DD"),
  disposalCategory: z.enum([
    "RUSAK_BERAT",
    "HILANG",
    "TIDAK_EKONOMIS",
    "USANG",
    "LAINNYA",
  ]),
  reason: z.string().trim().min(5, "Alasan penghapusan minimal 5 karakter").max(500),
});

export const DecideTransactionSchema = z.object({
  transactionId: z.string().uuid(),
  decision: z.enum(["APPROVED", "REJECTED"]),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
});
