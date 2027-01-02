import { randomBytes } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { kebun, lot, petani, setoran, tim } from "@/lib/data";
import { LABEL_PERAN, type Peran } from "@/lib/peran";
import { lotProof } from "@/lib/proof/lot";
import { transaction } from "./db";
import { normalKontak } from "./kontak";

const stafFarmlink = [
  { nama: "Bayu Prasetyo", peran: "Supervisor", email: "bayu@farmlink.example" },
  { nama: "Andini Larasati", peran: "Peninjau QC", email: "andini@farmlink.example" },
];

/** Akun contoh tidak punya kata sandi; hanya bisa dibuka lewat mode demo atau tautan sandi. */
export function seedPenggunaIfEmpty(db: DatabaseSync) {
  transaction(db, () => {
    const { n } = db.prepare("SELECT count(*) AS n FROM pengguna").get() as { n: number };
    if (n > 0) return;
    const peranDari = Object.fromEntries(Object.entries(LABEL_PERAN).map(([p, label]) => [label, p as Peran]));
    const add = db.prepare("INSERT INTO pengguna (nama, kontak, peran, contoh) VALUES (?, ?, ?, 1)");
    for (const m of [...tim, ...stafFarmlink]) add.run(m.nama, normalKontak(m.email), peranDari[m.peran]);
  });
}

/** Isi database kosong dengan data contoh yang sama dengan tampilan UI. */
export function seedIfEmpty(db: DatabaseSync) {
  transaction(db, () => {
    const { n } = db.prepare("SELECT count(*) AS n FROM petani").get() as { n: number };
    if (n > 0) return;

    const addPetani = db.prepare("INSERT INTO petani (id, nama, desa, kecamatan) VALUES (?, ?, ?, ?)");
    for (const p of petani) addPetani.run(p.id, p.nama, p.desa, p.kecamatan);

    const addKebun = db.prepare(
      `INSERT INTO kebun (id, id_publik, petani_id, nama, komoditas, luas_ha, status, versi_geometri)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const k of kebun) {
      addKebun.run(k.id, k.idPublik, k.petaniId, k.nama, k.komoditas, k.luasHa, k.status, k.geometri.at(-1)?.versi ?? 0);
    }

    const baris = setoran.map((s) => {
      const k = kebun.find((x) => x.id === s.kebunId)!;
      return {
        ...s,
        kebunIdPublik: k.idPublik,
        versiGeometri: k.geometri.at(-1)?.versi ?? 0,
        salt: randomBytes(16).toString("hex"),
      };
    });

    const addLot = db.prepare(
      `INSERT INTO lot (id, kode, komoditas, kode_hs, deskripsi, berat_bersih_kg, status, dibuat,
                        catatan_pengelola, merkle_root, proof_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const l of lot) {
      const bukti = lotProof({ ...l, setoran: baris.filter((s) => s.lotId === l.id) });
      addLot.run(
        l.id, l.kode, l.komoditas, l.kodeHS, l.deskripsi, l.beratBersihKg, l.status, l.dibuat,
        l.catatanPengelola ?? null, bukti.merkleRoot, bukti.proofHash,
      );
    }

    const addSetoran = db.prepare(
      `INSERT INTO setoran (id, kebun_id, versi_geometri, berat_kg, tanggal_setor, periode_panen, penerima, salt, lot_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const s of baris) {
      addSetoran.run(
        s.id, s.kebunId, s.versiGeometri, s.beratKg, s.tanggalSetor, s.periodePanen, s.penerima, s.salt, s.lotId ?? null,
      );
    }
  });
}
