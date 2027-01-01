import { expect, it } from "vitest";
import { lot, setoran } from "@/lib/data";
import { openDb } from "@/lib/server/db";
import { seedIfEmpty } from "@/lib/server/seed";

it("mengisi sekali saja", () => {
  const db = openDb(":memory:");
  seedIfEmpty(db);
  seedIfEmpty(db);
  expect(db.prepare("SELECT count(*) AS n FROM lot").get()).toEqual({ n: lot.length });
  expect(db.prepare("SELECT count(*) AS n FROM setoran").get()).toEqual({ n: setoran.length });
});

it("berat lot sama dengan jumlah setorannya", () => {
  const db = openDb(":memory:");
  seedIfEmpty(db);
  const selisih = db
    .prepare(
      `SELECT l.id FROM lot l JOIN setoran s ON s.lot_id = l.id
       GROUP BY l.id HAVING sum(s.berat_kg) <> l.berat_bersih_kg`,
    )
    .all();
  expect(selisih).toEqual([]);
});
