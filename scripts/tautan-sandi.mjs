// Buat tautan kata sandi dari server, untuk admin pertama atau admin yang lupa sandi.
// Pemakaian: npm run akun:tautan -- ramli@lestarigayo.coop.id
import { createHash, randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const kontak = process.argv[2]?.trim().toLowerCase();
const path = process.env.DATABASE_PATH ?? ".data/farmlink.db";

const gagal = (pesan) => {
  console.error(pesan);
  process.exit(1);
};
if (!kontak) gagal("Isi email atau nomor HP akun, misalnya: npm run akun:tautan -- nama@koperasi.id");
if (!existsSync(path)) gagal(`Database ${path} belum ada. Jalankan aplikasinya dan buka halaman masuk dulu.`);

const db = new DatabaseSync(path);
db.exec("PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;");
const akun = db.prepare("SELECT id, nama FROM pengguna WHERE kontak = ? AND aktif = 1").get(kontak);
if (!akun) gagal(`Tidak ada akun aktif dengan kontak ${kontak}.`);

const token = randomBytes(32).toString("base64url");
db.exec("BEGIN IMMEDIATE");
db.prepare("INSERT OR REPLACE INTO tautan_sandi (pengguna_id, token_hash, kedaluwarsa) VALUES (?, ?, ?)").run(
  akun.id,
  createHash("sha256").update(token).digest("hex"),
  Date.now() + 7 * 24 * 3_600_000,
);
db.prepare("INSERT INTO jejak (waktu, aksi, objek) VALUES (?, 'akun.tautan', ?)").run(new Date().toISOString(), `akun:${akun.id}`);
db.exec("COMMIT");

console.log(`Tautan untuk ${akun.nama}, berlaku 7 hari dan sekali pakai. Tambahkan alamat aplikasi di depannya:`);
console.log(`/buat-sandi/${token}`);
