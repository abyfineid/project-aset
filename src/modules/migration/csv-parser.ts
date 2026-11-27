export const MIGRATION_CSV_HEADERS = [
  "legacy_code",
  "asset_name",
  "category_code",
  "serial_number",
  "brand",
  "model",
  "specification",
  "acquisition_date",
  "acquisition_method",
  "acquisition_cost",
  "condition_code",
  "unit_code",
  "location_code",
  "notes",
] as const;

export function buildMigrationTemplateCsv(): string {
  const sampleRow = [
    "INV-LAMA-2024-001",
    "Laptop Dell Latitude 5430",
    "ELK",
    "SN-DELL-88991",
    "Dell",
    "Latitude 5430",
    "Core i5, RAM 16GB, SSD 512GB",
    "2024-08-15",
    "PEMBELIAN",
    "14500000",
    "BAIK",
    "FMIKOM",
    "K1-GDA-L2-LAB1",
    "Data migrasi awal lab komputer",
  ];

  return `\uFEFF${MIGRATION_CSV_HEADERS.join(",")}\r\n${sampleRow.map((v) => `"${v}"`).join(",")}\r\n`;
}

/**
 * Parses CSV text (handles UTF-8 BOM, CRLF/LF, and quoted commas/escaped quotes).
 */
export function parseCsvRecords(rawText: string): {
  headers: string[];
  rows: Record<string, string>[];
} {
  const text = rawText.replace(/^\uFEFF/, "").trim();
  if (!text) {
    return { headers: [], rows: [] };
  }

  const matrix: string[][] = [];
  let currentRow: string[] = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      currentRow.push(currentField.trim());
      currentField = "";
    } else if (ch === "\r" && next === "\n") {
      currentRow.push(currentField.trim());
      matrix.push(currentRow);
      currentRow = [];
      currentField = "";
      i++;
    } else if (ch === "\n" || ch === "\r") {
      currentRow.push(currentField.trim());
      matrix.push(currentRow);
      currentRow = [];
      currentField = "";
    } else {
      currentField += ch;
    }
  }

  currentRow.push(currentField.trim());
  if (currentRow.some((cell) => cell.length > 0)) {
    matrix.push(currentRow);
  }

  if (matrix.length === 0) {
    return { headers: [], rows: [] };
  }

  const headers = matrix[0].map((h) => h.trim().toLowerCase());
  const rows: Record<string, string>[] = [];

  for (let r = 1; r < matrix.length; r++) {
    const cells = matrix[r];
    if (cells.every((c) => c === "")) continue;
    const record: Record<string, string> = {};
    for (let c = 0; c < headers.length; c++) {
      record[headers[c]] = cells[c] ?? "";
    }
    rows.push(record);
  }

  return { headers, rows };
}
