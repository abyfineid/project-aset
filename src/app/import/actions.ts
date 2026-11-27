"use server";

import { revalidatePath } from "next/cache";
import { getAuthenticatedContext } from "@/lib/auth-session";
import {
  runAssetMigrationImport,
  type MigrationImportSummary,
} from "@/modules/migration/service";

export interface ImportActionState {
  summary?: MigrationImportSummary;
  error?: string;
}

export async function runMigrationImportAction(
  _prev: ImportActionState,
  formData: FormData,
): Promise<ImportActionState> {
  const ctx = await getAuthenticatedContext();
  if (!ctx) return { error: "Sesi berakhir. Silakan masuk kembali." };

  const mode = formData.get("mode") === "COMMIT" ? "COMMIT" : "DRY_RUN";
  const file = formData.get("csvFile");
  let csvText = String(formData.get("csvText") ?? "").trim();

  if (file instanceof File && file.size > 0) {
    csvText = await file.text();
  }

  if (!csvText) {
    return { error: "Pilih file CSV atau tempel isi CSV terlebih dahulu." };
  }

  try {
    const summary = await runAssetMigrationImport(ctx, { csvText, mode });
    if (mode === "COMMIT") {
      revalidatePath("/assets");
      revalidatePath("/dashboard");
      revalidatePath("/reports");
    }
    return { summary };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Gagal memproses impor migrasi.",
    };
  }
}
