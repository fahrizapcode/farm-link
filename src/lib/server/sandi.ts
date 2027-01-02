import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";
import { AppError } from "./error";

const N = 2 ** 15;
const R = 8;
const P = 3;
const PANJANG = 32;

const turunkan = (sandi: string, salt: Buffer, panjang: number, o: ScryptOptions) =>
  new Promise<Buffer>((ok, gagal) =>
    scrypt(sandi.normalize("NFKC"), salt, panjang, { ...o, maxmem: 64 * 1024 * 1024 }, (e, k) => (e ? gagal(e) : ok(k))),
  );

export function periksaSandiBaru(sandi: unknown): string {
  if (typeof sandi !== "string" || sandi.length < 10 || sandi.length > 200) {
    throw new AppError(400, "Kata sandi harus 10-200 karakter.");
  }
  return sandi;
}

/** Format: scrypt$N$r$p$salt$hash. Parameternya ikut disimpan supaya bisa dinaikkan nanti. */
export async function hashSandi(sandi: string): Promise<string> {
  const salt = randomBytes(16);
  const kunci = await turunkan(sandi, salt, PANJANG, { N, r: R, p: P });
  return ["scrypt", N, R, P, salt.toString("base64url"), kunci.toString("base64url")].join("$");
}

// Dipakai kalau akunnya tidak ada, supaya lama prosesnya sama dan tidak membocorkan akun mana yang terdaftar.
const PALSU = ["scrypt", N, R, P, "AAAAAAAAAAAAAAAAAAAAAA", Buffer.alloc(PANJANG).toString("base64url")].join("$");

export async function cocokSandi(sandi: string, tersimpan: string | null): Promise<boolean> {
  const [, n, r, p, salt, hash] = (tersimpan ?? PALSU).split("$");
  const harap = Buffer.from(hash, "base64url");
  const kunci = await turunkan(sandi, Buffer.from(salt, "base64url"), harap.length, { N: +n, r: +r, p: +p });
  return timingSafeEqual(kunci, harap) && tersimpan !== null;
}
