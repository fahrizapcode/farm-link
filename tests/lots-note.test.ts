import { expect, it } from "vitest";
import { addLotNote } from "@/lib/server/lots";
import { dbContoh } from "./helpers/db";

it("catatan membuka lot yang tertahan", () => {
  const db = dbContoh();
  const l = addLotNote(db, "LOT-2026-015", "Kebun sudah diukur ulang, luas 5,8 ha.");
  expect(l).toMatchObject({ status: "siap-paket", catatanPengelola: "Kebun sudah diukur ulang, luas 5,8 ha." });
});

it("menolak catatan kosong dan lot yang tidak tertahan", () => {
  const db = dbContoh();
  expect(() => addLotNote(db, "LOT-2026-015", " ")).toThrow(/10-1000/);
  expect(() => addLotNote(db, "LOT-2026-014", "Catatan yang cukup panjang")).toThrow(/tidak sedang menunggu/);
  expect(() => addLotNote(db, "X", "Catatan yang cukup panjang")).toThrow(/tidak ditemukan/);
});
