import { expect, it } from "vitest";
import { masukDenganSandi } from "@/lib/server/masuk";
import { hashSandi } from "@/lib/server/sandi";
import { dbContoh } from "./helpers/db";

const now = new Date("2027-01-02T00:00:00Z");
const SANDI = "sandi-untuk-tes";
const EMAIL = "ramli@lestarigayo.coop.id";

// scrypt sengaja lambat, jadi cukup dihitung sekali.
const hash = hashSandi(SANDI);

async function dbBersandi() {
  const db = dbContoh();
  db.prepare("UPDATE pengguna SET sandi = ? WHERE peran IN ('admin', 'pengepul')").run(await hash);
  return db;
}

it("bisa masuk dengan email atau nomor HP", async () => {
  const db = await dbBersandi();
  const a = await masukDenganSandi(db, "Ramli@lestarigayo.coop.id", SANDI, now);
  expect(a).toEqual({ id: 1, nama: "Teuku Ramli", kontak: EMAIL, peran: "admin" });
  expect((await masukDenganSandi(db, "+62 812 6655 0091", SANDI, now)).peran).toBe("pengepul");
});

it("pesan gagal sama untuk sandi salah, akun tidak ada, akun tanpa sandi, dan akun nonaktif", async () => {
  const db = await dbBersandi();
  const pesan = async (kontak: string, sandi: string) =>
    masukDenganSandi(db, kontak, sandi, now).then(() => "masuk", (e: Error) => e.message);
  const salah = await pesan(EMAIL, "sandi-yang-salah");
  expect(salah).toMatch(/salah/);
  expect(await pesan("tidakada@x.id", SANDI)).toBe(salah);
  expect(await pesan("aisyah@lestarigayo.coop.id", SANDI)).toBe(salah);
  db.exec("UPDATE pengguna SET aktif = 0 WHERE id = 1");
  expect(await pesan(EMAIL, SANDI)).toBe(salah);
});

it("mengunci setelah lima kali gagal, walau dikirim bersamaan", async () => {
  const db = await dbBersandi();
  const hasil = await Promise.allSettled(Array.from({ length: 8 }, () => masukDenganSandi(db, EMAIL, "salah-terus", now)));
  const status = hasil.map((h) => (h as PromiseRejectedResult).reason.status);
  expect(status.filter((s) => s === 401)).toHaveLength(5);
  await expect(masukDenganSandi(db, EMAIL, SANDI, now)).rejects.toMatchObject({ status: 429 });
  const nanti = new Date(now.getTime() + 15 * 60_000);
  expect((await masukDenganSandi(db, EMAIL, SANDI, nanti)).id).toBe(1);
});

it("berhasil masuk menghapus hitungan gagal", async () => {
  const db = await dbBersandi();
  await expect(masukDenganSandi(db, EMAIL, "salah", now)).rejects.toThrow();
  await masukDenganSandi(db, EMAIL, SANDI, now);
  expect(db.prepare("SELECT count(*) AS n FROM percobaan_masuk").get()).toEqual({ n: 0 });
});
