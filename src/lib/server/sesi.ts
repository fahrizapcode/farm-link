import type { DatabaseSync } from "node:sqlite";
import type { Peran } from "@/lib/peran";
import { hashToken, tokenBaru } from "./token";

export type Akun = { id: number; nama: string; kontak: string; peran: Peran };

const JAM = 3_600_000;
export const UMUR_SINGKAT_MS = 12 * JAM;
export const UMUR_PANJANG_MS = 30 * 24 * JAM;

export function buatSesi(db: DatabaseSync, penggunaId: number, umurMs: number, now = new Date()): string {
  const token = tokenBaru();
  db.prepare("DELETE FROM sesi WHERE kedaluwarsa <= ?").run(now.getTime());
  db.prepare("INSERT INTO sesi (token_hash, pengguna_id, kedaluwarsa) VALUES (?, ?, ?)").run(
    hashToken(token),
    penggunaId,
    now.getTime() + umurMs,
  );
  return token;
}

export function bacaSesi(db: DatabaseSync, token: string | undefined, now = new Date()): Akun | null {
  if (!token) return null;
  const r = db
    .prepare(
      `SELECT p.id, p.nama, p.kontak, p.peran FROM sesi s JOIN pengguna p ON p.id = s.pengguna_id
       WHERE s.token_hash = ? AND s.kedaluwarsa > ? AND p.aktif = 1`,
    )
    .get(hashToken(token), now.getTime());
  return r ? ({ ...r } as Akun) : null;
}

export function hapusSesi(db: DatabaseSync, token: string | undefined) {
  if (token) db.prepare("DELETE FROM sesi WHERE token_hash = ?").run(hashToken(token));
}

export function hapusSemuaSesi(db: DatabaseSync, penggunaId: number) {
  db.prepare("DELETE FROM sesi WHERE pengguna_id = ?").run(penggunaId);
}
