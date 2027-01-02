import { expect, it } from "vitest";
import { anchorLot } from "@/lib/server/anchor";
import { jejakObjek, objekAkun } from "@/lib/server/jejak";
import { addLotNote, createLot } from "@/lib/server/lots";
import { setAktif } from "@/lib/server/tim";
import { dbContoh } from "./helpers/db";
import { ledgerTiruan } from "./helpers/ledger";

it("mencatat siapa membentuk lot", () => {
  const db = dbContoh();
  const now = new Date("2027-01-02T00:00:00Z");
  const l = createLot(db, { kode: "LG-TES-1", deskripsi: "Kopi", setoranIds: ["STR-1048"] }, now, 2);
  expect(jejakObjek(db, l.id)).toMatchObject([{ aksi: "lot.buat", nama: "Cut Nyak Aisyah", waktu: now.toISOString() }]);
});

it("tindakan yang gagal tidak meninggalkan jejak", () => {
  const db = dbContoh();
  expect(() => addLotNote(db, "LOT-2026-014", "Catatan yang cukup panjang", 1)).toThrow();
  expect(() => setAktif(db, 1, false, 1)).toThrow();
  expect(db.prepare("SELECT count(*) AS n FROM jejak").get()).toEqual({ n: 0 });
});

it("pengiriman ke Stellar dicatat sekali walau dicoba lagi", async () => {
  const db = dbContoh();
  const ledger = ledgerTiruan();
  const now = new Date("2027-01-01T00:00:00Z");
  await anchorLot(db, "LOT-2026-014", ledger, now, 1);
  await anchorLot(db, "LOT-2026-014", ledger, now, 2);
  expect(jejakObjek(db, "LOT-2026-014")).toMatchObject([{ aksi: "lot.stellar", nama: "Teuku Ramli" }]);
});

it("mencatat akun yang dinonaktifkan", () => {
  const db = dbContoh();
  setAktif(db, 3, false, 1);
  expect(jejakObjek(db, objekAkun(3))).toMatchObject([{ aksi: "akun.nonaktif", nama: "Teuku Ramli" }]);
});
