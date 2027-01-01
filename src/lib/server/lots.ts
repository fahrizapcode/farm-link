import type { DatabaseSync } from "node:sqlite";
import type { Komoditas, StatusKebun, StatusLot } from "@/lib/data";
import { lotProof } from "@/lib/proof/lot";
import { volumePerKebun } from "@/lib/volume";
import { transaction } from "./db";

export type SetoranRow = {
  id: string;
  kebunId: string;
  kebunIdPublik: string;
  namaKebun: string;
  namaPetani: string;
  komoditas: Komoditas;
  luasHa: number;
  statusKebun: StatusKebun;
  versiGeometri: number;
  beratKg: number;
  tanggalSetor: string;
  periodePanen: string;
  penerima: string;
  salt: string;
};

export type LotRow = {
  id: string;
  kode: string;
  komoditas: Komoditas;
  kodeHS: string;
  deskripsi: string;
  beratBersihKg: number;
  status: StatusLot;
  dibuat: string;
  catatanPengelola: string | null;
  merkleRoot: string;
  proofHash: string;
  jumlahSetoran: number;
};

export class LotError extends Error {
  constructor(
    readonly status: 400 | 404 | 409 | 422,
    message: string,
  ) {
    super(message);
  }
}

const PILIH_LOT = `
  SELECT id, kode, komoditas, kode_hs AS kodeHS, deskripsi, berat_bersih_kg AS beratBersihKg, status, dibuat,
         catatan_pengelola AS catatanPengelola, merkle_root AS merkleRoot, proof_hash AS proofHash,
         (SELECT count(*) FROM setoran s WHERE s.lot_id = lot.id) AS jumlahSetoran
  FROM lot`;

const PILIH_SETORAN = `
  SELECT s.id, s.kebun_id AS kebunId, k.id_publik AS kebunIdPublik, k.nama AS namaKebun, p.nama AS namaPetani,
         k.komoditas, k.luas_ha AS luasHa, k.status AS statusKebun, s.versi_geometri AS versiGeometri,
         s.berat_kg AS beratKg, s.tanggal_setor AS tanggalSetor, s.periode_panen AS periodePanen,
         s.penerima, s.salt
  FROM setoran s JOIN kebun k ON k.id = s.kebun_id JOIN petani p ON p.id = k.petani_id`;

// node:sqlite memberi objek tanpa prototipe; React menolaknya sebagai props.
const baris = <T>(r: unknown) => ({ ...(r as object) }) as T;

export const listLots = (db: DatabaseSync) =>
  db.prepare(`${PILIH_LOT} ORDER BY id DESC`).all().map(baris<LotRow>);

export function getLotRow(db: DatabaseSync, id: string): LotRow | null {
  const r = db.prepare(`${PILIH_LOT} WHERE id = ?`).get(id);
  return r ? baris<LotRow>(r) : null;
}

export const lotDeposits = (db: DatabaseSync, lotId: string) =>
  db.prepare(`${PILIH_SETORAN} WHERE s.lot_id = ? ORDER BY s.id`).all(lotId).map(baris<SetoranRow>);

export const availableDeposits = (db: DatabaseSync) =>
  db.prepare(`${PILIH_SETORAN} WHERE s.lot_id IS NULL ORDER BY s.id`).all().map(baris<SetoranRow>);
