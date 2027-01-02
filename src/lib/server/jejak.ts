import type { DatabaseSync } from "node:sqlite";

export const LABEL_AKSI = {
  "lot.buat": "Membentuk lot",
  "lot.catatan": "Menambahkan catatan pengelola",
  "lot.stellar": "Mengirim bukti ke Stellar",
  "akun.undang": "Mengundang anggota",
  "akun.tautan": "Membuat tautan sandi",
  "akun.sandi": "Membuat kata sandi",
  "akun.aktif": "Mengaktifkan akun",
  "akun.nonaktif": "Menonaktifkan akun",
} as const;

export type Aksi = keyof typeof LABEL_AKSI;
export type JejakRow = { id: number; waktu: string; aksi: Aksi; nama: string | null };

export const objekAkun = (id: number) => `akun:${id}`;

/** Catat siapa melakukan apa. Panggil di dalam transaksi yang sama dengan perubahannya. */
export function catatJejak(db: DatabaseSync, penggunaId: number | null, aksi: Aksi, objek: string, now = new Date()) {
  db.prepare("INSERT INTO jejak (waktu, pengguna_id, aksi, objek) VALUES (?, ?, ?, ?)").run(
    now.toISOString(),
    penggunaId,
    aksi,
    objek,
  );
}

export const jejakObjek = (db: DatabaseSync, objek: string): JejakRow[] =>
  db
    .prepare(
      `SELECT j.id, j.waktu, j.aksi, p.nama FROM jejak j LEFT JOIN pengguna p ON p.id = j.pengguna_id
       WHERE j.objek = ? ORDER BY j.id DESC`,
    )
    .all(objek)
    .map((r) => ({ ...r }) as JejakRow);
