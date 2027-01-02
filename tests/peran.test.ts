import { expect, it } from "vitest";
import { bolehBuka, tujuanSetelahMasuk } from "@/lib/peran";

it("membatasi halaman sesuai peran", () => {
  expect(bolehBuka("staf-ekspor", "/koperasi/lot/baru")).toBe(true);
  expect(bolehBuka("pengepul", "/koperasi/lot")).toBe(false);
  expect(bolehBuka("qc", "/qc-lain")).toBe(false);
});

it("halaman tim hanya untuk admin", () => {
  expect(bolehBuka("admin", "/koperasi/tim")).toBe(true);
  expect(bolehBuka("staf-ekspor", "/koperasi/tim")).toBe(false);
});

it("kembali ke halaman yang tadi dibuka", () => {
  expect(tujuanSetelahMasuk("admin", "/koperasi/lot?x=1")).toBe("/koperasi/lot?x=1");
  expect(tujuanSetelahMasuk("admin", null)).toBe("/koperasi");
});

it.each(["//jahat.example/koperasi", "/\\jahat.example", "https://jahat.example", "/koperasi/../qc", "/koperasi/..//jahat.example"])(
  "menolak tujuan %s",
  (next) => expect(tujuanSetelahMasuk("admin", next)).toBe("/koperasi"),
);
