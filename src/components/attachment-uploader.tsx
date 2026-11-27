"use client";

import { useState } from "react";
import { upload } from "@vercel/blob/client";
import { recordAttachmentAction } from "@/app/assets/actions";

async function computeSha256Hex(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function AttachmentUploader({ assetId }: { assetId: string }) {
  const [documentType, setDocumentType] = useState<
    "PHOTO" | "INVOICE" | "BAST" | "WARRANTY" | "CONTRACT" | "HIBAH" | "OTHER"
  >("PHOTO");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setBusy(true);
    setError(null);
    setMessage(null);

    try {
      const sha256Checksum = await computeSha256Hex(file);
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const pathname = `attachments/asset/${assetId}/${safeName}`;

      const blob = await upload(pathname, file, {
        access: "private",
        handleUploadUrl: "/api/upload",
        clientPayload: JSON.stringify({
          entityType: "ASSET",
          entityId: assetId,
          documentType,
        }),
      });

      await recordAttachmentAction({
        entityType: "ASSET",
        entityId: assetId,
        documentType,
        fileName: file.name,
        mimeType: file.type || "application/octet-stream",
        fileSize: file.size,
        sha256Checksum,
        blobPathname: blob.pathname,
      });

      setMessage(`Berhasil mengunggah ${file.name} ke penyimpanan privat.`);
      e.target.value = "";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah dokumen.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
      <h3 className="text-sm font-semibold">Unggah Dokumen / Foto Privat</h3>
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={documentType}
          onChange={(e) => setDocumentType(e.target.value as typeof documentType)}
          className="rounded-md border px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        >
          <option value="PHOTO">Foto Aset</option>
          <option value="INVOICE">Faktur / Invoice</option>
          <option value="BAST">Berita Acara (BAST)</option>
          <option value="WARRANTY">Kartu Garansi</option>
          <option value="CONTRACT">Kontrak</option>
          <option value="HIBAH">Dokumen Hibah</option>
          <option value="OTHER">Lainnya</option>
        </select>

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          disabled={busy}
          onChange={handleFileChange}
          className="text-xs"
        />
      </div>
      <p className="text-xs text-zinc-500">
        Format diizinkan: JPG, PNG, WEBP, PDF (maks. 10 MB). File dikirim langsung ke
        Vercel Blob Private Store.
      </p>
      {busy && <p className="text-xs text-emerald-600">Mengunggah &amp; memverifikasi checksum...</p>}
      {message && <p className="text-xs text-emerald-600">{message}</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
