import { expect, it } from "vitest";
import { demoAktif, masukDemo } from "@/lib/server/masuk";
import { dbContoh } from "./helpers/db";

it("mode demo mati di produksi kecuali dinyalakan", () => {
  expect(demoAktif({ NODE_ENV: "development" })).toBe(true);
  expect(demoAktif({ NODE_ENV: "production" })).toBe(false);
  expect(demoAktif({ NODE_ENV: "production", DEMO_LOGIN: "1" })).toBe(true);
  expect(demoAktif({ NODE_ENV: "development", DEMO_LOGIN: "0" })).toBe(false);
});

it("hanya membuka akun contoh", () => {
  const db = dbContoh();
  expect(masukDemo(db, "qc").nama).toBe("Andini Larasati");
  db.exec("UPDATE pengguna SET contoh = 0 WHERE peran = 'qc'");
  expect(() => masukDemo(db, "qc")).toThrow(/tidak ada/);
  expect(() => masukDemo(db, { a: 1 })).toThrow(/tidak ada/);
});
