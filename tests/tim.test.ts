import { expect, it } from "vitest";
import { masukDemo, masukDenganSandi } from "@/lib/server/masuk";
import { bacaSesi, buatSesi } from "@/lib/server/sesi";
import { UMUR_TAUTAN_MS, bacaTautan, buatTautanSandi, listTim, pakaiTautan, setAktif, undangAnggota } from "@/lib/server/tim";
import { dbContoh } from "./helpers/db";

const now = new Date("2027-01-02T00:00:00Z");
const baru = { nama: "Sari", kontak: "sari@koperasi.id", peran: "staf-ekspor" };
const SANDI = "sandi-untuk-tes";

it("admin koperasi tidak melihat dan tidak bisa mengubah staf FarmLink", () => {
  const db = dbContoh();
  expect(listTim(db)).toHaveLength(7);
  const { id } = masukDemo(db, "qc");
  expect(() => setAktif(db, id, false, 1)).toThrow(/tidak ditemukan/);
  expect(() => buatTautanSandi(db, id, now)).toThrow(/tidak ditemukan/);
  expect(() => undangAnggota(db, { ...baru, peran: "qc" }, now)).toThrow(/Pilih peran/);
});

it("anggota yang diundang membuat sandi sekali lalu bisa masuk", async () => {
  const db = dbContoh();
  const { anggota, token } = undangAnggota(db, baru, now);
  expect(anggota).toMatchObject({ nama: "Sari", aktif: true, punyaSandi: false });
  const hasil = await Promise.allSettled([pakaiTautan(db, token, SANDI, now), pakaiTautan(db, token, "sandi-orang-lain", now)]);
  expect(hasil.filter((h) => h.status === "fulfilled")).toHaveLength(1);
  const sandi = hasil[0].status === "fulfilled" ? SANDI : "sandi-orang-lain";
  expect((await masukDenganSandi(db, baru.kontak, sandi, now)).id).toBe(anggota.id);
});

it("menolak kontak yang sudah dipakai walau penulisannya beda", () => {
  const db = dbContoh();
  expect(() => undangAnggota(db, { ...baru, kontak: "+62 812 6655 0091" }, now)).toThrow(/sudah dipakai/);
});

it("tautan mati setelah 7 hari atau setelah dibuat ulang", () => {
  const db = dbContoh();
  const a = buatTautanSandi(db, 1, now).token;
  expect(bacaTautan(db, a, now)?.id).toBe(1);
  expect(bacaTautan(db, a, new Date(now.getTime() + UMUR_TAUTAN_MS))).toBeNull();
  buatTautanSandi(db, 1, now);
  expect(bacaTautan(db, a, now)).toBeNull();
});

it("sandi baru mengeluarkan sesi lama dan menutup pintu demo", async () => {
  const db = dbContoh();
  const sesi = buatSesi(db, 1, 1000, now);
  await pakaiTautan(db, buatTautanSandi(db, 1, now).token, SANDI, now);
  expect(bacaSesi(db, sesi, now)).toBeNull();
  expect(() => masukDemo(db, "admin")).toThrow();
});

it("menonaktifkan anggota mencabut sesi dan tautannya", () => {
  const db = dbContoh();
  const sesi = buatSesi(db, 2, 1000, now);
  const { token } = buatTautanSandi(db, 2, now);
  expect(setAktif(db, 2, false, 1).aktif).toBe(false);
  setAktif(db, 2, true, 1);
  expect(bacaSesi(db, sesi, now)).toBeNull();
  expect(bacaTautan(db, token, now)).toBeNull();
  expect(() => setAktif(db, 1, false, 1)).toThrow(/akun sendiri/);
});
