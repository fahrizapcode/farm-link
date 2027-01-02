import type { DatabaseSync } from "node:sqlite";
import { PERAN_KOPERASI, type Peran } from "@/lib/peran";
import { transaction } from "./db";
import { AppError } from "./error";
import { catatJejak, objekAkun } from "./jejak";
import { normalKontak } from "./kontak";
import { hashSandi, periksaSandiBaru } from "./sandi";
import { hapusSemuaSesi, type Akun } from "./sesi";
import { hashToken, tokenBaru } from "./token";

export type Anggota = { id: number; nama: string; kontak: string; peran: Peran; aktif: boolean; punyaSandi: boolean };

export const UMUR_TAUTAN_MS = 7 * 24 * 3_600_000;

// Admin koperasi tidak boleh melihat atau mengubah akun staf FarmLink.
const PERAN_SQL = PERAN_KOPERASI.map((p) => `'${p}'`).join(", ");

export function listTim(db: DatabaseSync): Anggota[] {
  return db
    .prepare(
      `SELECT id, nama, kontak, peran, aktif, sandi IS NOT NULL AS punyaSandi FROM pengguna
       WHERE peran IN (${PERAN_SQL}) ORDER BY id`,
    )
    .all()
    .map((r) => ({ ...r, aktif: r.aktif === 1, punyaSandi: r.punyaSandi === 1 }) as Anggota);
}

function anggota(db: DatabaseSync, id: number): Anggota {
  const a = listTim(db).find((x) => x.id === id);
  if (!a) throw new AppError(404, "Anggota tidak ditemukan.");
  return a;
}

/** Tautan sekali pakai untuk membuat kata sandi. Tautan lama akun ini langsung tidak berlaku. */
function simpanTautan(db: DatabaseSync, penggunaId: number, now: Date): string {
  const token = tokenBaru();
  db.prepare("INSERT OR REPLACE INTO tautan_sandi (pengguna_id, token_hash, kedaluwarsa) VALUES (?, ?, ?)").run(
    penggunaId,
    hashToken(token),
    now.getTime() + UMUR_TAUTAN_MS,
  );
  return token;
}

export function undangAnggota(db: DatabaseSync, body: unknown, now = new Date(), oleh: number | null = null) {
  const b = (body ?? {}) as Record<string, unknown>;
  const nama = typeof b.nama === "string" ? b.nama.trim() : "";
  if (!nama || nama.length > 100) throw new AppError(400, "Nama wajib diisi, maksimal 100 karakter.");
  const kontak = normalKontak(b.kontak);
  const peran = PERAN_KOPERASI.find((p) => p === b.peran);
  if (!peran) throw new AppError(400, "Pilih peran anggota.");
  return transaction(db, () => {
    if (db.prepare("SELECT 1 FROM pengguna WHERE kontak = ?").get(kontak)) {
      throw new AppError(409, "Email atau nomor HP ini sudah dipakai akun lain.");
    }
    const { lastInsertRowid } = db
      .prepare("INSERT INTO pengguna (nama, kontak, peran) VALUES (?, ?, ?)")
      .run(nama, kontak, peran);
    const id = Number(lastInsertRowid);
    catatJejak(db, oleh, "akun.undang", objekAkun(id), now);
    return { anggota: anggota(db, id), token: simpanTautan(db, id, now) };
  });
}

export function buatTautanSandi(db: DatabaseSync, id: number, now = new Date(), oleh: number | null = null) {
  return transaction(db, () => {
    const a = anggota(db, id);
    if (!a.aktif) throw new AppError(409, "Aktifkan akun ini dulu.");
    catatJejak(db, oleh, "akun.tautan", objekAkun(id), now);
    return { anggota: a, token: simpanTautan(db, id, now) };
  });
}

export function setAktif(db: DatabaseSync, id: number, aktif: unknown, olehId: number): Anggota {
  if (typeof aktif !== "boolean") throw new AppError(400, "Status akun tidak sah.");
  return transaction(db, () => {
    anggota(db, id);
    if (id === olehId && !aktif) throw new AppError(409, "Anda tidak bisa menonaktifkan akun sendiri.");
    db.prepare("UPDATE pengguna SET aktif = ? WHERE id = ?").run(aktif ? 1 : 0, id);
    if (!aktif) {
      hapusSemuaSesi(db, id);
      db.prepare("DELETE FROM tautan_sandi WHERE pengguna_id = ?").run(id);
    }
    catatJejak(db, olehId, aktif ? "akun.aktif" : "akun.nonaktif", objekAkun(id));
    return anggota(db, id);
  });
}

export function bacaTautan(db: DatabaseSync, token: string, now = new Date()): Akun | null {
  const r = db
    .prepare(
      `SELECT p.id, p.nama, p.kontak, p.peran FROM tautan_sandi t JOIN pengguna p ON p.id = t.pengguna_id
       WHERE t.token_hash = ? AND t.kedaluwarsa > ? AND p.aktif = 1`,
    )
    .get(hashToken(token), now.getTime());
  return r ? ({ ...r } as Akun) : null;
}

const TAUTAN_MATI = "Tautan ini sudah dipakai atau kedaluwarsa. Minta tautan baru ke admin koperasi.";

/** Simpan kata sandi baru, habiskan tautannya, dan keluarkan semua sesi lama. */
export async function pakaiTautan(db: DatabaseSync, token: string, sandiBaru: unknown, now = new Date()): Promise<Akun> {
  const sandi = periksaSandiBaru(sandiBaru);
  if (!bacaTautan(db, token, now)) throw new AppError(404, TAUTAN_MATI);
  const hash = await hashSandi(sandi);
  return transaction(db, () => {
    const akun = bacaTautan(db, token, now); // Bisa saja sudah dipakai selama sandi di-hash.
    if (!akun) throw new AppError(404, TAUTAN_MATI);
    // Akun yang sudah punya sandi bukan akun contoh lagi, jadi tidak bisa dibuka lewat mode demo.
    db.prepare("UPDATE pengguna SET sandi = ?, contoh = 0 WHERE id = ?").run(hash, akun.id);
    db.prepare("DELETE FROM tautan_sandi WHERE pengguna_id = ?").run(akun.id);
    db.prepare("DELETE FROM percobaan_masuk WHERE kontak = ?").run(akun.kontak);
    hapusSemuaSesi(db, akun.id);
    catatJejak(db, akun.id, "akun.sandi", objekAkun(akun.id), now);
    return akun;
  });
}
