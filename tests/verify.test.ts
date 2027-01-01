import { expect, it } from "vitest";
import { petani } from "@/lib/data";
import { anchorLot } from "@/lib/server/anchor";
import { getLotRow } from "@/lib/server/lots";
import { verifyLot } from "@/lib/server/verify";
import { dbContoh } from "./helpers/db";
import { ledgerTiruan } from "./helpers/ledger";

const LOT = "LOT-2026-014";

async function tercatat() {
  const [db, ledger] = [dbContoh(), ledgerTiruan()];
  const a = await anchorLot(db, LOT, ledger, new Date("2027-01-01T00:00:00Z"));
  return { db, ledger, a, hash: getLotRow(db, LOT)!.proofHash };
}

it("cocok kalau data dan ledger sama", async () => {
  const { db, ledger, hash } = await tercatat();
  expect((await verifyLot(db, hash, ledger))?.status).toBe("cocok");
});

it("mendeteksi setoran yang diubah setelah dicatat", async () => {
  const { db, ledger, hash } = await tercatat();
  db.exec("UPDATE setoran SET berat_kg = berat_kg + 1 WHERE id = 'STR-1041'");
  expect((await verifyLot(db, hash, ledger))?.status).toBe("data-berubah");
});

it("mendeteksi isi ledger yang berbeda", async () => {
  const { db, ledger, hash, a } = await tercatat();
  const tx = ledger.isi.get(a.txHash)!;
  ledger.isi.set(a.txHash, { ...tx, memoHash: "00".repeat(32) });
  expect((await verifyLot(db, hash, ledger))?.status).toBe("ledger-beda");
  ledger.isi.set(a.txHash, { ...tx, source: "GORANGLAIN" });
  expect((await verifyLot(db, hash, ledger))?.status).toBe("ledger-beda");
  ledger.isi.delete(a.txHash);
  expect((await verifyLot(db, hash, ledger))?.status).toBe("ledger-beda");
});

it("tidak mengaku cocok kalau Horizon tidak bisa dibaca", async () => {
  const { db, ledger, hash } = await tercatat();
  ledger.cariError = new Error("503");
  expect((await verifyLot(db, hash, ledger))?.status).toBe("ledger-tak-terbaca");
});

it("membedakan belum dicatat dan tidak ditemukan", async () => {
  const db = dbContoh();
  expect((await verifyLot(db, getLotRow(db, LOT)!.proofHash, ledgerTiruan()))?.status).toBe("belum-dicatat");
  expect(await verifyLot(db, "00".repeat(32), ledgerTiruan())).toBeNull();
  expect(await verifyLot(db, "bukan-hash", ledgerTiruan())).toBeNull();
});

it("tidak membocorkan nama petani atau salt", async () => {
  const { db, ledger, hash } = await tercatat();
  const json = JSON.stringify(await verifyLot(db, hash, ledger));
  for (const p of petani) expect(json).not.toContain(p.nama);
  expect(json).not.toContain("salt");
});
