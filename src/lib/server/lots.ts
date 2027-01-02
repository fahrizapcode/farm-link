import type { DatabaseSync } from "node:sqlite";
import type { Komoditas, StatusKebun, StatusLot } from "@/lib/data";
import { lotProof } from "@/lib/proof/lot";
import { volumePerKebun } from "@/lib/volume";
import { transaction } from "./db";
import { AppError } from "./error";
import { catatJejak } from "./jejak";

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

export class LotError extends AppError {}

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

const KODE_HS: Record<Komoditas, string> = { Kopi: "0901.11", Kakao: "1801.00" };

export type LotBaru = { kode: string; deskripsi: string; setoranIds: string[] };

export function parseLotBaru(body: unknown): LotBaru {
  const b = (body ?? {}) as Record<string, unknown>;
  const kode = typeof b.kode === "string" ? b.kode.trim().toUpperCase() : "";
  const deskripsi = typeof b.deskripsi === "string" ? b.deskripsi.trim() : "";
  if (!/^[A-Z0-9-]{3,30}$/.test(kode)) {
    throw new LotError(400, "Kode lot harus 3-30 karakter: huruf, angka, atau tanda hubung.");
  }
  if (!deskripsi || deskripsi.length > 200) throw new LotError(400, "Deskripsi produk wajib diisi, maksimal 200 karakter.");
  const ids = b.setoranIds;
  if (!Array.isArray(ids) || ids.length === 0 || !ids.every((x) => typeof x === "string")) {
    throw new LotError(400, "Pilih minimal satu setoran.");
  }
  return { kode, deskripsi, setoranIds: [...new Set<string>(ids)] };
}

/** Nomor urut lot berikutnya, misalnya 17. */
export function nextLotNumber(db: DatabaseSync): number {
  const r = db.prepare("SELECT max(CAST(substr(id, 10) AS INTEGER)) AS n FROM lot").get() as { n: number | null };
  return (r.n ?? 0) + 1;
}

const tanggalJakarta = (d: Date) => d.toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" });

export function createLot(db: DatabaseSync, input: LotBaru, now = new Date(), oleh: number | null = null): LotRow {
  return transaction(db, () => {
    if (db.prepare("SELECT 1 FROM lot WHERE kode = ?").get(input.kode)) {
      throw new LotError(409, `Kode lot ${input.kode} sudah dipakai.`);
    }
    const tersedia = new Map(availableDeposits(db).map((s) => [s.id, s]));
    const setoran = input.setoranIds.map((id) => {
      const s = tersedia.get(id);
      if (!s) throw new LotError(409, `Setoran ${id} tidak ditemukan atau sudah masuk lot lain.`);
      if (s.statusKebun !== "siap-ekspor") {
        throw new LotError(422, `Setoran ${id} berasal dari kebun yang belum siap ekspor.`);
      }
      return s;
    });
    const komoditas = setoran[0].komoditas;
    if (setoran.some((s) => s.komoditas !== komoditas)) {
      throw new LotError(422, "Kopi dan kakao tidak boleh dicampur dalam satu lot.");
    }

    const dibuat = tanggalJakarta(now);
    const isi = {
      id: `LOT-${dibuat.slice(0, 4)}-${String(nextLotNumber(db)).padStart(3, "0")}`,
      kode: input.kode,
      komoditas,
      kodeHS: KODE_HS[komoditas],
      deskripsi: input.deskripsi,
      beratBersihKg: setoran.reduce((a, s) => a + s.beratKg, 0),
      dibuat,
    };
    const status: StatusLot = volumePerKebun(setoran).some((r) => r.lebih) ? "perlu-catatan" : "siap-paket";
    const bukti = lotProof({ ...isi, setoran });

    db.prepare(
      `INSERT INTO lot (id, kode, komoditas, kode_hs, deskripsi, berat_bersih_kg, status, dibuat, merkle_root, proof_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      isi.id, isi.kode, isi.komoditas, isi.kodeHS, isi.deskripsi, isi.beratBersihKg, status, isi.dibuat,
      bukti.merkleRoot, bukti.proofHash,
    );
    const pasang = db.prepare("UPDATE setoran SET lot_id = ? WHERE id = ?");
    for (const s of setoran) pasang.run(isi.id, s.id);
    catatJejak(db, oleh, "lot.buat", isi.id, now);
    return getLotRow(db, isi.id)!;
  });
}

/** Catatan pengelola membuka lot yang tertahan karena volumenya melebihi kapasitas. */
export function addLotNote(db: DatabaseSync, id: string, catatan: unknown, oleh: number | null = null): LotRow {
  const teks = typeof catatan === "string" ? catatan.trim() : "";
  if (teks.length < 10 || teks.length > 1000) throw new LotError(400, "Catatan harus 10-1000 karakter.");
  return transaction(db, () => {
    const l = getLotRow(db, id);
    if (!l) throw new LotError(404, "Lot tidak ditemukan.");
    if (l.status !== "perlu-catatan") throw new LotError(409, "Lot ini tidak sedang menunggu catatan.");
    db.prepare("UPDATE lot SET catatan_pengelola = ?, status = 'siap-paket' WHERE id = ?").run(teks, id);
    catatJejak(db, oleh, "lot.catatan", id);
    return getLotRow(db, id)!;
  });
}
