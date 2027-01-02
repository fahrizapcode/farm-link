import { expect, it } from "vitest";
import { migrate, openDb, transaction } from "@/lib/server/db";

it("migrasi aman dijalankan ulang", () => {
  const db = openDb(":memory:");
  expect(() => migrate(db)).not.toThrow();
});

it("transaksi yang gagal tidak meninggalkan data", () => {
  const db = openDb(":memory:");
  expect(() =>
    transaction(db, () => {
      db.exec("INSERT INTO petani VALUES ('P1', 'A', 'B', 'C')");
      throw new Error("gagal");
    }),
  ).toThrow("gagal");
  expect(db.prepare("SELECT count(*) AS n FROM petani").get()).toEqual({ n: 0 });
});

it("menolak kebun tanpa petani yang terdaftar", () => {
  const db = openDb(":memory:");
  expect(() =>
    db.exec("INSERT INTO kebun VALUES ('K1', 'fl_1', 'TIDAK-ADA', 'Kebun', 'Kopi', 1.0, 'hijau', 1)"),
  ).toThrow(/FOREIGN KEY/);
});

it("menolak peran yang tidak dikenal", () => {
  const db = openDb(":memory:");
  expect(() => db.exec("INSERT INTO pengguna (nama, kontak, peran) VALUES ('A', 'a@x', 'bos')")).toThrow(/CHECK/);
});
