import { expect, it } from "vitest";
import { bacaSesi, buatSesi, hapusSemuaSesi, hapusSesi } from "@/lib/server/sesi";
import { dbContoh } from "./helpers/db";

const now = new Date("2027-01-02T00:00:00Z");

it("sesi berlaku sampai batas waktunya", () => {
  const db = dbContoh();
  const t = buatSesi(db, 1, 1000, now);
  expect(bacaSesi(db, t, now)).toMatchObject({ id: 1, nama: "Teuku Ramli", peran: "admin" });
  expect(bacaSesi(db, t, new Date(now.getTime() + 1000))).toBeNull();
});

it("token asli tidak disimpan di database", () => {
  const db = dbContoh();
  const t = buatSesi(db, 1, 1000, now);
  expect(JSON.stringify(db.prepare("SELECT * FROM sesi").all())).not.toContain(t);
});

it("token kosong atau asal ditolak", () => {
  const db = dbContoh();
  expect(bacaSesi(db, undefined, now)).toBeNull();
  expect(bacaSesi(db, "asal", now)).toBeNull();
});

it("keluar hanya menutup satu sesi, hapus semua menutup sisanya", () => {
  const db = dbContoh();
  const [a, b] = [buatSesi(db, 1, 1000, now), buatSesi(db, 1, 1000, now)];
  hapusSesi(db, a);
  expect(bacaSesi(db, a, now)).toBeNull();
  expect(bacaSesi(db, b, now)).not.toBeNull();
  hapusSemuaSesi(db, 1);
  expect(bacaSesi(db, b, now)).toBeNull();
});

it("akun nonaktif langsung kehilangan akses", () => {
  const db = dbContoh();
  const t = buatSesi(db, 1, 1000, now);
  db.exec("UPDATE pengguna SET aktif = 0 WHERE id = 1");
  expect(bacaSesi(db, t, now)).toBeNull();
});
