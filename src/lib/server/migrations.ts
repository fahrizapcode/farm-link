// Migrasi berurutan. Jangan ubah yang sudah dirilis; tambahkan entri baru.
export const migrations: string[] = [
  `
  CREATE TABLE petani (
    id TEXT PRIMARY KEY,
    nama TEXT NOT NULL,
    desa TEXT NOT NULL,
    kecamatan TEXT NOT NULL
  ) STRICT;

  CREATE TABLE kebun (
    id TEXT PRIMARY KEY,
    id_publik TEXT NOT NULL UNIQUE,
    petani_id TEXT NOT NULL REFERENCES petani(id),
    nama TEXT NOT NULL,
    komoditas TEXT NOT NULL CHECK (komoditas IN ('Kopi', 'Kakao')),
    luas_ha REAL NOT NULL CHECK (luas_ha > 0),
    status TEXT NOT NULL,
    versi_geometri INTEGER NOT NULL DEFAULT 0
  ) STRICT;

  CREATE TABLE lot (
    id TEXT PRIMARY KEY,
    kode TEXT NOT NULL UNIQUE,
    komoditas TEXT NOT NULL CHECK (komoditas IN ('Kopi', 'Kakao')),
    kode_hs TEXT NOT NULL,
    deskripsi TEXT NOT NULL,
    berat_bersih_kg REAL NOT NULL CHECK (berat_bersih_kg > 0),
    status TEXT NOT NULL CHECK (status IN ('draf', 'perlu-catatan', 'siap-paket', 'terkirim')),
    dibuat TEXT NOT NULL,
    catatan_pengelola TEXT,
    merkle_root TEXT NOT NULL,
    proof_hash TEXT NOT NULL UNIQUE
  ) STRICT;

  CREATE TABLE setoran (
    id TEXT PRIMARY KEY,
    kebun_id TEXT NOT NULL REFERENCES kebun(id),
    versi_geometri INTEGER NOT NULL,
    berat_kg REAL NOT NULL CHECK (berat_kg > 0),
    tanggal_setor TEXT NOT NULL,
    periode_panen TEXT NOT NULL,
    penerima TEXT NOT NULL,
    salt TEXT NOT NULL,
    lot_id TEXT REFERENCES lot(id)
  ) STRICT;

  CREATE INDEX setoran_lot ON setoran(lot_id);
  `,
  `
  CREATE TABLE anchor (
    lot_id TEXT PRIMARY KEY REFERENCES lot(id),
    proof_hash TEXT NOT NULL,
    tx_hash TEXT NOT NULL UNIQUE,
    source TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('menunggu', 'tercatat')),
    kedaluwarsa TEXT NOT NULL,
    ledger INTEGER,
    waktu TEXT
  ) STRICT;
  `,
];
