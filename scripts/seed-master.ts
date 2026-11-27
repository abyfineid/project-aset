import { getDb, getPool } from "../src/db";
import {
  assetCategories,
  fundingSources,
  locations,
  orgUnits,
  vendors,
} from "../src/db/schema";

async function seedMasterData() {
  const db = getDb();

  await db
    .insert(orgUnits)
    .values([
      { code: "UNUGHA", name: "Universitas Nahdlatul Ulama Al Ghazali Cilacap", unitType: "UNIVERSITAS" },
      { code: "SARPRAS", name: "Biro Sarana dan Prasarana", unitType: "BIRO" },
      { code: "FMIKOM", name: "Fakultas Matematika dan Ilmu Komputer", unitType: "FAKULTAS" },
      { code: "FKIP", name: "Fakultas Keguruan dan Ilmu Pendidikan", unitType: "FAKULTAS" },
      { code: "BAU", name: "Biro Administrasi Umum & Keuangan", unitType: "BIRO" },
    ])
    .onConflictDoNothing({ target: orgUnits.code });

  await db
    .insert(locations)
    .values([
      { code: "K1-GDA-L1-R101", name: "Ruang Server & TI", campus: "Kampus Utama Kesugihan", building: "Gedung A", floor: "Lantai 1", room: "R.101", locationType: "ROOM" },
      { code: "K1-GDA-L2-LAB1", name: "Laboratorium Komputer 1", campus: "Kampus Utama Kesugihan", building: "Gedung A", floor: "Lantai 2", room: "Lab 1", locationType: "ROOM" },
      { code: "K1-GDG-SARPRAS", name: "Gudang Utama Sarpras", campus: "Kampus Utama Kesugihan", building: "Gedung Penunjang", floor: "Lantai 1", room: "Gudang Aset", locationType: "WAREHOUSE" },
    ])
    .onConflictDoNothing({ target: locations.code });

  await db
    .insert(assetCategories)
    .values([
      { code: "ELK", name: "Komputer & Elektronik", measurementUnit: "UNIT", isCapitalizable: true, defaultUsefulLifeMonths: 48 },
      { code: "FUR", name: "Furnitur & Meubelair", measurementUnit: "UNIT", isCapitalizable: true, defaultUsefulLifeMonths: 60 },
      { code: "LAB", name: "Peralatan Laboratorium", measurementUnit: "UNIT", isCapitalizable: true, defaultUsefulLifeMonths: 60 },
      { code: "KND", name: "Kendaraan Operasional", measurementUnit: "UNIT", isCapitalizable: true, defaultUsefulLifeMonths: 96 },
    ])
    .onConflictDoNothing({ target: assetCategories.code });

  await db
    .insert(fundingSources)
    .values([
      { code: "APBU-2026", name: "Anggaran Internal UNUGHA 2026", fiscalYear: 2026 },
      { code: "HIBAH-DIKTI", name: "Hibah Kementerian / Eksternal", fiscalYear: 2026 },
    ])
    .onConflictDoNothing({ target: fundingSources.code });

  await db
    .insert(vendors)
    .values([
      { code: "VND-UMUM", name: "Mitra Pengadaan Kampus (Default)" },
    ])
    .onConflictDoNothing({ target: vendors.code });

  console.log("Master data seed completed cleanly (idempotent).");
  await getPool().end();
}

seedMasterData().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
