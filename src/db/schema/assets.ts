import { sql } from "drizzle-orm";
import {
  bigserial,
  boolean,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import {
  assetCategories,
  assetTypes,
  fundingSources,
  locations,
  orgUnits,
  vendors,
} from "./master";

export const ASSET_STATUSES = [
  "DRAFT",
  "DITERIMA",
  "TERSEDIA",
  "DIGUNAKAN",
  "DIPINJAM",
  "DALAM_PEMELIHARAAN",
  "RUSAK",
  "DIUSULKAN_HAPUS",
  "DIHAPUS",
  "HILANG",
] as const;

export const assetCodeSequences = pgTable("asset_code_sequences", {
  prefix: varchar("prefix", { length: 64 }).primaryKey(),
  lastSeq: integer("last_seq").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const assets = pgTable(
  "assets",
  {
    assetId: uuid("asset_id").defaultRandom().primaryKey(),
    assetCode: varchar("asset_code", { length: 80 }).notNull().unique(),
    legacyCode: varchar("legacy_code", { length: 100 }),
    assetName: varchar("asset_name", { length: 200 }).notNull(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => assetCategories.id, { onDelete: "restrict" }),
    typeId: uuid("type_id").references(() => assetTypes.id, { onDelete: "set null" }),
    serialNumber: varchar("serial_number", { length: 120 }),
    barcodeValue: varchar("barcode_value", { length: 120 }).notNull().unique(),
    brand: varchar("brand", { length: 100 }),
    model: varchar("model", { length: 100 }),
    specification: text("specification"),
    attributes: jsonb("attributes").$type<Record<string, unknown>>().notNull().default({}),
    acquisitionDate: date("acquisition_date").notNull(),
    acquisitionMethod: varchar("acquisition_method", { length: 40 }).notNull(), // PEMBELIAN, HIBAH, TRANSFER, LAINNYA
    vendorId: uuid("vendor_id").references(() => vendors.id, { onDelete: "set null" }),
    fundingSourceId: uuid("funding_source_id").references(() => fundingSources.id, {
      onDelete: "set null",
    }),
    purchaseDocNo: varchar("purchase_doc_no", { length: 100 }),
    acquisitionCost: numeric("acquisition_cost", { precision: 18, scale: 2 }).notNull().default("0"),
    conditionCode: varchar("condition_code", { length: 30 }).notNull().default("BAIK"), // BAIK, RUSAK_RINGAN, RUSAK_BERAT
    assetStatus: varchar("asset_status", { length: 30 }).notNull().default("DRAFT"),
    currentUnitId: uuid("current_unit_id").references(() => orgUnits.id, {
      onDelete: "restrict",
    }),
    currentLocationId: uuid("current_location_id").references(() => locations.id, {
      onDelete: "restrict",
    }),
    custodianUserId: text("custodian_user_id"),
    assignmentStartDate: date("assignment_start_date"),
    warrantyEndDate: date("warranty_end_date"),
    isGroupAsset: boolean("is_group_asset").notNull().default(false),
    isActive: boolean("is_active").notNull().default(true),
    rowVersion: integer("row_version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    createdBy: text("created_by").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    updatedBy: text("updated_by").notNull(),
  },
  (table) => [
    index("idx_assets_status").on(table.assetStatus),
    index("idx_assets_unit_loc").on(table.currentUnitId, table.currentLocationId),
    index("idx_assets_category").on(table.categoryId),
    index("idx_assets_serial").on(table.serialNumber),
    index("idx_assets_legacy").on(table.legacyCode),
  ],
);

export const assetTransactions = pgTable(
  "asset_transactions",
  {
    transactionId: uuid("transaction_id").defaultRandom().primaryKey(),
    transactionNo: varchar("transaction_no", { length: 60 }).notNull().unique(),
    assetId: uuid("asset_id")
      .notNull()
      .references(() => assets.assetId, { onDelete: "restrict" }),
    transactionType: varchar("transaction_type", { length: 40 }).notNull(), // PENERIMAAN, MUTASI, PINJAM, KEMBALI, PENYESUAIAN, PENGHAPUSAN
    transactionDate: timestamp("transaction_date", { withTimezone: true }).notNull().defaultNow(),
    effectiveDate: date("effective_date"),
    fromUnitId: uuid("from_unit_id").references(() => orgUnits.id, { onDelete: "restrict" }),
    toUnitId: uuid("to_unit_id").references(() => orgUnits.id, { onDelete: "restrict" }),
    fromLocationId: uuid("from_location_id").references(() => locations.id, {
      onDelete: "restrict",
    }),
    toLocationId: uuid("to_location_id").references(() => locations.id, {
      onDelete: "restrict",
    }),
    fromCustodianId: text("from_custodian_id"),
    toCustodianId: text("to_custodian_id"),
    dueDate: date("due_date"),
    returnedAt: timestamp("returned_at", { withTimezone: true }),
    reason: text("reason").notNull(),
    approvalStatus: varchar("approval_status", { length: 30 }).notNull().default("PENDING"), // DRAFT, PENDING, APPROVED, REJECTED, REVISED, CANCELLED
    payload: jsonb("payload").$type<Record<string, unknown>>().notNull().default({}),
    createdBy: text("created_by").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_asset_tx_asset").on(table.assetId),
    index("idx_asset_tx_status").on(table.approvalStatus),
  ],
);

export const approvalSteps = pgTable("approval_steps", {
  id: uuid("id").defaultRandom().primaryKey(),
  transactionId: uuid("transaction_id")
    .notNull()
    .references(() => assetTransactions.transactionId, { onDelete: "cascade" }),
  stepOrder: integer("step_order").notNull(),
  approverRole: varchar("approver_role", { length: 40 }).notNull(),
  approverUserId: text("approver_user_id"),
  decision: varchar("decision", { length: 20 }).notNull().default("PENDING"), // PENDING, APPROVED, REJECTED, REVISED
  notes: text("notes"),
  decidedAt: timestamp("decided_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const assetAssignments = pgTable(
  "asset_assignments",
  {
    assignmentId: uuid("assignment_id").defaultRandom().primaryKey(),
    assetId: uuid("asset_id")
      .notNull()
      .references(() => assets.assetId, { onDelete: "restrict" }),
    unitId: uuid("unit_id")
      .notNull()
      .references(() => orgUnits.id, { onDelete: "restrict" }),
    locationId: uuid("location_id")
      .notNull()
      .references(() => locations.id, { onDelete: "restrict" }),
    custodianId: text("custodian_id"),
    transactionId: uuid("transaction_id").references(() => assetTransactions.transactionId, {
      onDelete: "set null",
    }),
    isGroupException: boolean("is_group_exception").notNull().default(false),
    startAt: timestamp("start_at", { withTimezone: true }).notNull().defaultNow(),
    endAt: timestamp("end_at", { withTimezone: true }),
    reason: text("reason"),
    createdBy: text("created_by").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("uq_active_assignment_per_asset")
      .on(table.assetId)
      .where(sql`${table.endAt} IS NULL AND ${table.isGroupException} = false`),
  ],
);

export const maintenanceOrders = pgTable("maintenance_orders", {
  maintenanceId: uuid("maintenance_id").defaultRandom().primaryKey(),
  orderNo: varchar("order_no", { length: 60 }).notNull().unique(),
  assetId: uuid("asset_id")
    .notNull()
    .references(() => assets.assetId, { onDelete: "restrict" }),
  reportedBy: text("reported_by").notNull(),
  requestedAt: timestamp("requested_at", { withTimezone: true }).notNull().defaultNow(),
  urgency: varchar("urgency", { length: 20 }).notNull().default("NORMAL"), // LOW, NORMAL, HIGH, CRITICAL
  symptom: text("symptom").notNull(),
  diagnosis: text("diagnosis"),
  actionTaken: text("action_taken"),
  replacedParts: text("replaced_parts"),
  assignedTechnicianId: text("assigned_technician_id"),
  vendorId: uuid("vendor_id").references(() => vendors.id, { onDelete: "set null" }),
  cost: numeric("cost", { precision: 18, scale: 2 }).notNull().default("0"),
  status: varchar("status", { length: 30 }).notNull().default("OPEN"), // OPEN, ASSIGNED, IN_PROGRESS, COMPLETED, CANCELLED
  startedAt: timestamp("started_at", { withTimezone: true }),
  closedAt: timestamp("closed_at", { withTimezone: true }),
  testResult: text("test_result"),
  recommendation: text("recommendation"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const stocktakes = pgTable("stocktakes", {
  stocktakeId: uuid("stocktake_id").defaultRandom().primaryKey(),
  sessionCode: varchar("session_code", { length: 60 }).notNull().unique(),
  title: varchar("title", { length: 200 }).notNull(),
  periodStart: date("period_start").notNull(),
  periodEnd: date("period_end").notNull(),
  scopeUnitId: uuid("scope_unit_id").references(() => orgUnits.id, { onDelete: "restrict" }),
  scopeLocationId: uuid("scope_location_id").references(() => locations.id, {
    onDelete: "restrict",
  }),
  status: varchar("status", { length: 30 }).notNull().default("OPEN"), // DRAFT, OPEN, REVIEW, CLOSED
  createdBy: text("created_by").notNull(),
  closedAt: timestamp("closed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const stocktakeItems = pgTable(
  "stocktake_items",
  {
    itemId: uuid("item_id").defaultRandom().primaryKey(),
    stocktakeId: uuid("stocktake_id")
      .notNull()
      .references(() => stocktakes.stocktakeId, { onDelete: "cascade" }),
    assetId: uuid("asset_id").references(() => assets.assetId, { onDelete: "restrict" }),
    scannedCode: varchar("scanned_code", { length: 80 }).notNull(),
    expectedUnitId: uuid("expected_unit_id").references(() => orgUnits.id, {
      onDelete: "set null",
    }),
    expectedLocationId: uuid("expected_location_id").references(() => locations.id, {
      onDelete: "set null",
    }),
    observedLocationId: uuid("observed_location_id").references(() => locations.id, {
      onDelete: "set null",
    }),
    observedCondition: varchar("observed_condition", { length: 30 }),
    observedStatus: varchar("observed_status", { length: 30 }),
    observedCustodianId: text("observed_custodian_id"),
    resultCode: varchar("result_code", { length: 40 }).notNull(), // MATCH, LOCATION_MISMATCH, CUSTODIAN_MISMATCH, DAMAGED, MISSING, UNREGISTERED
    notes: text("notes"),
    checkedBy: text("checked_by").notNull(),
    checkedAt: timestamp("checked_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("uq_stocktake_asset").on(table.stocktakeId, table.assetId)],
);

export const assetFinancials = pgTable("asset_financials", {
  assetId: uuid("asset_id")
    .primaryKey()
    .references(() => assets.assetId, { onDelete: "restrict" }),
  capitalizationFlag: boolean("capitalization_flag").notNull().default(false),
  residualValue: numeric("residual_value", { precision: 18, scale: 2 }).notNull().default("0"),
  usefulLifeMonths: integer("useful_life_months"),
  depreciationMethod: varchar("depreciation_method", { length: 40 }),
  depreciationStartDate: date("depreciation_start_date"),
  accumulatedDepreciation: numeric("accumulated_depreciation", {
    precision: 18,
    scale: 2,
  })
    .notNull()
    .default("0"),
  bookValue: numeric("book_value", { precision: 18, scale: 2 }).notNull().default("0"),
  lastCalculatedAt: timestamp("last_calculated_at", { withTimezone: true }),
  approvedByFinance: boolean("approved_by_finance").notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const attachments = pgTable(
  "attachments",
  {
    attachmentId: uuid("attachment_id").defaultRandom().primaryKey(),
    entityType: varchar("entity_type", { length: 40 }).notNull(), // ASSET, TRANSACTION, MAINTENANCE, STOCKTAKE
    entityId: uuid("entity_id").notNull(),
    documentType: varchar("document_type", { length: 40 }).notNull(), // PHOTO, INVOICE, BAST, WARRANTY, CONTRACT, HIBAH, OTHER
    fileName: varchar("file_name", { length: 255 }).notNull(),
    mimeType: varchar("mime_type", { length: 120 }).notNull(),
    fileSize: integer("file_size").notNull(),
    sha256Checksum: varchar("sha256_checksum", { length: 64 }).notNull(),
    blobPathname: text("blob_pathname").notNull().unique(),
    uploadedBy: text("uploaded_by").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("idx_attachments_entity").on(table.entityType, table.entityId)],
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    logId: bigserial("log_id", { mode: "number" }).primaryKey(),
    actorId: text("actor_id"),
    actorRole: varchar("actor_role", { length: 40 }),
    eventAt: timestamp("event_at", { withTimezone: true }).notNull().defaultNow(),
    action: varchar("action", { length: 80 }).notNull(),
    entityType: varchar("entity_type", { length: 60 }).notNull(),
    entityId: text("entity_id").notNull(),
    beforeJson: jsonb("before_json"),
    afterJson: jsonb("after_json"),
    reason: text("reason"),
    requestId: varchar("request_id", { length: 100 }),
    sourceIp: varchar("source_ip", { length: 64 }),
  },
  (table) => [
    index("idx_audit_entity").on(table.entityType, table.entityId),
    index("idx_audit_event_at").on(table.eventAt),
  ],
);
