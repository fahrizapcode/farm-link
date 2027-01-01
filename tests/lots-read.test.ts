import { expect, it } from "vitest";
import { availableDeposits, getLotRow, listLots, lotDeposits } from "@/lib/server/lots";
import { dbContoh } from "./helpers/db";

it("membaca lot beserta jumlah setorannya", () => {
  const db = dbContoh();
  expect(listLots(db).map((l) => [l.id, l.jumlahSetoran])).toEqual([
    ["LOT-2026-016", 1],
    ["LOT-2026-015", 3],
    ["LOT-2026-014", 3],
  ]);
  expect(getLotRow(db, "LOT-2026-014")?.beratBersihKg).toBe(990);
  expect(getLotRow(db, "TIDAK-ADA")).toBeNull();
});

it("setoran yang sudah masuk lot tidak tersedia lagi", () => {
  const db = dbContoh();
  const tersedia = availableDeposits(db).map((s) => s.id);
  expect(tersedia).toContain("STR-1048");
  for (const s of lotDeposits(db, "LOT-2026-014")) expect(tersedia).not.toContain(s.id);
});
