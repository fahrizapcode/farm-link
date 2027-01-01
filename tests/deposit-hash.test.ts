import { expect, it } from "vitest";
import { depositHash } from "@/lib/proof/deposit";

const dasar = {
  id: "STR-1",
  kebunIdPublik: "fl_1",
  versiGeometri: 1,
  beratKg: 420,
  tanggalSetor: "2026-10-03",
  periodePanen: "Okt 2026",
  salt: "00",
};

it("stabil untuk data yang sama", () => {
  expect(depositHash(dasar)).toMatch(/^[0-9a-f]{64}$/);
  expect(depositHash({ ...dasar })).toBe(depositHash(dasar));
});

it.each([
  ["id", "STR-2"],
  ["kebunIdPublik", "fl_2"],
  ["versiGeometri", 2],
  ["beratKg", 421],
  ["tanggalSetor", "2026-10-04"],
  ["periodePanen", "Nov 2026"],
  ["salt", "01"],
])("berubah kalau %s berubah", (kunci, nilai) => {
  expect(depositHash({ ...dasar, [kunci]: nilai })).not.toBe(depositHash(dasar));
});
