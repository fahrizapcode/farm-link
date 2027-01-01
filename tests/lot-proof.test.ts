import { expect, it } from "vitest";
import { lotProof, type LotProofInput } from "@/lib/proof/lot";

const setoran = (id: string, beratKg: number) => ({
  id,
  kebunIdPublik: "fl_1",
  versiGeometri: 1,
  beratKg,
  tanggalSetor: "2026-10-03",
  periodePanen: "Okt 2026",
  salt: id,
});

const lot: LotProofInput = {
  id: "LOT-1",
  kode: "LG-1",
  komoditas: "Kopi",
  kodeHS: "0901.11",
  deskripsi: "Green coffee",
  beratBersihKg: 300,
  dibuat: "2026-10-08",
  setoran: [setoran("A", 100), setoran("B", 200)],
};

it("berubah kalau isi lot berubah", () => {
  const asli = lotProof(lot);
  expect(lotProof({ ...lot, beratBersihKg: 301 }).proofHash).not.toBe(asli.proofHash);
  expect(lotProof({ ...lot, kodeHS: "1801.00" }).proofHash).not.toBe(asli.proofHash);
});

it("berubah kalau satu setoran diubah walau totalnya tetap", () => {
  const diubah = lotProof({ ...lot, setoran: [setoran("A", 150), setoran("B", 150)] });
  expect(diubah.merkleRoot).not.toBe(lotProof(lot).merkleRoot);
  expect(diubah.proofHash).not.toBe(lotProof(lot).proofHash);
});

it("tidak bergantung pada urutan setoran", () => {
  expect(lotProof({ ...lot, setoran: [...lot.setoran].reverse() })).toEqual(lotProof(lot));
});
