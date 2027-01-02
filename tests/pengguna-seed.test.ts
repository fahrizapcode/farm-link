import { expect, it } from "vitest";
import { normalKontak } from "@/lib/server/kontak";
import { seedPenggunaIfEmpty } from "@/lib/server/seed";
import { dbContoh } from "./helpers/db";

it("setiap peran punya akun contoh tanpa kata sandi", () => {
  const db = dbContoh();
  seedPenggunaIfEmpty(db);
  expect(db.prepare("SELECT count(DISTINCT peran) AS peran, count(*) AS n, count(sandi) AS sandi FROM pengguna").get()).toEqual({
    peran: 6,
    n: 9,
    sandi: 0,
  });
});

it("menyamakan penulisan kontak", () => {
  expect(normalKontak(" Ramli@LestariGayo.coop.id ")).toBe("ramli@lestarigayo.coop.id");
  expect(normalKontak("+62 812-6655-0091")).toBe("081266550091");
  expect(normalKontak("0812-6655-0091")).toBe("081266550091");
  expect(() => normalKontak("ramli")).toThrow(/email atau nomor HP/);
});
