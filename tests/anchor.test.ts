import { expect, it } from "vitest";
import { anchorLot, getAnchor } from "@/lib/server/anchor";
import { TxRejected } from "@/lib/server/stellar";
import { dbContoh } from "./helpers/db";
import { ledgerTiruan } from "./helpers/ledger";

const LOT = "LOT-2026-014";
const now = new Date("2027-01-01T00:00:00Z");

it("mencatat lot sekali saja", async () => {
  const [db, ledger] = [dbContoh(), ledgerTiruan()];
  expect(await anchorLot(db, LOT, ledger, now)).toMatchObject({ status: "tercatat", ledger: 42 });
  await anchorLot(db, LOT, ledger, now);
  expect(ledger.dikirim).toBe(1);
});

it("tidak mengirim ganda kalau dua permintaan datang bersamaan", async () => {
  const [db, ledger] = [dbContoh(), ledgerTiruan()];
  const hasil = await Promise.allSettled([anchorLot(db, LOT, ledger, now), anchorLot(db, LOT, ledger, now)]);
  expect(hasil.map((h) => h.status).sort()).toEqual(["fulfilled", "rejected"]);
  expect(ledger.dikirim).toBe(1);
});

it("timeout yang ternyata berhasil dipulihkan tanpa kirim ulang", async () => {
  const [db, ledger] = [dbContoh(), ledgerTiruan()];
  ledger.gagalKirim = new Error("timeout");
  ledger.masukWalauGagal = true;
  expect((await anchorLot(db, LOT, ledger, now)).status).toBe("menunggu");
  expect((await anchorLot(db, LOT, ledger, now)).status).toBe("tercatat");
  expect(ledger.dikirim).toBe(1);
});

it("timeout yang hilang baru dikirim ulang setelah kedaluwarsa", async () => {
  const [db, ledger] = [dbContoh(), ledgerTiruan()];
  ledger.gagalKirim = new Error("timeout");
  await anchorLot(db, LOT, ledger, now);
  ledger.gagalKirim = null;
  expect((await anchorLot(db, LOT, ledger, now)).status).toBe("menunggu");
  expect(ledger.dikirim).toBe(1);
  expect((await anchorLot(db, LOT, ledger, new Date("2027-01-01T00:05:00Z"))).status).toBe("tercatat");
  expect(ledger.dikirim).toBe(2);
});

it("penolakan jaringan tidak meninggalkan catatan", async () => {
  const [db, ledger] = [dbContoh(), ledgerTiruan()];
  ledger.gagalKirim = new TxRejected("ditolak");
  await expect(anchorLot(db, LOT, ledger, now)).rejects.toThrow(TxRejected);
  expect(getAnchor(db, LOT)).toBeNull();
});

it.each(["LOT-2026-015", "LOT-2026-016", "TIDAK-ADA"])("menolak %s", async (id) => {
  const ledger = ledgerTiruan();
  await expect(anchorLot(dbContoh(), id, ledger, now)).rejects.toThrow();
  expect(ledger.dikirim).toBe(0);
});
