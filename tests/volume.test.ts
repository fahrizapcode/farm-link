import { expect, it } from "vitest";
import { volumePerKebun } from "@/lib/volume";

const s = (kebunId: string, luasHa: number, beratKg: number) => ({
  kebunId,
  namaKebun: kebunId,
  namaPetani: "A",
  komoditas: "Kopi" as const,
  luasHa,
  beratKg,
});

it("menjumlahkan setoran per kebun, bukan per lot", () => {
  const hasil = volumePerKebun([s("K1", 1, 500), s("K1", 1, 401), s("K2", 10, 100)]);
  expect(hasil.map((r) => [r.kebunId, r.kg, r.kapasitasKg, r.lebih])).toEqual([
    ["K1", 901, 900, true],
    ["K2", 100, 9000, false],
  ]);
});

it("tepat di batas kapasitas masih wajar", () => {
  expect(volumePerKebun([s("K1", 1, 900)])[0].lebih).toBe(false);
});
