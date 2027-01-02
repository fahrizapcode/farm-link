import type { DatabaseSync } from "node:sqlite";
import type { Peran } from "@/lib/peran";
import { AppError } from "./error";
import { normalKontak } from "./kontak";
import { cocokSandi } from "./sandi";
import type { Akun } from "./sesi";

const JENDELA_MS = 15 * 60_000;
const MAKS_GAGAL = 5;

/**
 * Periksa kontak dan kata sandi. Lima kali gagal dalam 15 menit mengunci kontak itu sementara.
 * Percobaan dicatat sebelum sandi diperiksa, supaya permintaan paralel tidak lolos dari batas.
 */
export async function masukDenganSandi(db: DatabaseSync, kontakMasuk: unknown, sandi: unknown, now = new Date()): Promise<Akun> {
  if (typeof sandi !== "string" || !sandi || sandi.length > 200) throw new AppError(400, "Isi kata sandi.");
  const kontak = normalKontak(kontakMasuk);

  db.prepare("DELETE FROM percobaan_masuk WHERE waktu <= ?").run(now.getTime() - JENDELA_MS);
  const { n } = db.prepare("SELECT count(*) AS n FROM percobaan_masuk WHERE kontak = ?").get(kontak) as { n: number };
  if (n >= MAKS_GAGAL) throw new AppError(429, "Terlalu banyak percobaan. Coba lagi 15 menit lagi.");
  db.prepare("INSERT INTO percobaan_masuk (kontak, waktu) VALUES (?, ?)").run(kontak, now.getTime());

  const r = db.prepare("SELECT id, nama, kontak, peran, sandi FROM pengguna WHERE kontak = ? AND aktif = 1").get(kontak) as
    | (Akun & { sandi: string | null })
    | undefined;
  if (!(await cocokSandi(sandi, r?.sandi ?? null)) || !r) {
    throw new AppError(401, "Email, nomor HP, atau kata sandi salah.");
  }
  db.prepare("DELETE FROM percobaan_masuk WHERE kontak = ?").run(kontak);
  return { id: r.id, nama: r.nama, kontak: r.kontak, peran: r.peran };
}

/** Mode demo menyala saat pengembangan; di produksi harus dinyalakan dengan DEMO_LOGIN=1. */
export function demoAktif(env: Record<string, string | undefined> = process.env): boolean {
  return env.DEMO_LOGIN ? env.DEMO_LOGIN === "1" : env.NODE_ENV === "development";
}

/** Masuk sebagai akun contoh. Akun sungguhan tidak pernah bisa dibuka lewat sini. */
export function masukDemo(db: DatabaseSync, peran: unknown): Akun {
  const r =
    typeof peran === "string" &&
    db
      .prepare("SELECT id, nama, kontak, peran FROM pengguna WHERE peran = ? AND contoh = 1 AND aktif = 1 ORDER BY id LIMIT 1")
      .get(peran as Peran);
  if (!r) throw new AppError(404, "Akun contoh untuk peran ini tidak ada.");
  return { ...r } as Akun;
}
