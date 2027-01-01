import { expect, it } from "vitest";
import { lotProof } from "@/lib/proof/lot";
import { availableDeposits, createLot, lotDeposits, parseLotBaru } from "@/lib/server/lots";
import { dbContoh } from "./helpers/db";

const input = { kode: "LG-ARB-017", deskripsi: "Green coffee", setoranIds: ["STR-1048", "STR-1049"] };

it("membentuk lot dengan bukti yang bisa dihitung ulang", () => {
  const db = dbContoh();
  const l = createLot(db, input, new Date("2026-12-31T18:00:00Z"));
  // Pukul 01.00 WIB sudah masuk tahun baru.
  expect(l).toMatchObject({ id: "LOT-2027-017", dibuat: "2027-01-01", beratBersihKg: 670, status: "siap-paket" });
  const ulang = lotProof({ ...l, setoran: lotDeposits(db, l.id) });
  expect(ulang).toEqual({ merkleRoot: l.merkleRoot, proofHash: l.proofHash });
});

it("menolak setoran dari kebun yang belum siap ekspor", () => {
  expect(() => createLot(dbContoh(), { ...input, setoranIds: ["STR-1050"] })).toThrow(/belum siap ekspor/);
});

it("menolak setoran dan kode yang sudah dipakai, tanpa meninggalkan sisa", () => {
  const db = dbContoh();
  const awal = availableDeposits(db).length;
  expect(() => createLot(db, { ...input, setoranIds: ["STR-1048", "STR-1041"] })).toThrow(/sudah masuk lot lain/);
  expect(() => createLot(db, { ...input, kode: "LG-ARB-014" })).toThrow(/sudah dipakai/);
  expect(availableDeposits(db)).toHaveLength(awal);
});

it("menahan lot yang volumenya melebihi kapasitas kebun", () => {
  const db = dbContoh();
  db.exec("UPDATE setoran SET berat_kg = 5000 WHERE id = 'STR-1048'");
  expect(createLot(db, input).status).toBe("perlu-catatan");
});

it.each([null, {}, { ...input, kode: "a b" }, { ...input, deskripsi: " " }, { ...input, setoranIds: [] }, { ...input, setoranIds: [1] }])(
  "menolak masukan tidak sah %#",
  (body) => {
    expect(() => parseLotBaru(body)).toThrow();
  },
);
