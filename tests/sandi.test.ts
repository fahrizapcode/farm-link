import { expect, it } from "vitest";
import { cocokSandi, hashSandi, periksaSandiBaru } from "@/lib/server/sandi";

it("hanya menerima kata sandi yang benar", async () => {
  const h = await hashSandi("kopi gayo pagi");
  expect(h).not.toContain("kopi");
  expect(await cocokSandi("kopi gayo pagi", h)).toBe(true);
  expect(await cocokSandi("kopi gayo sore", h)).toBe(false);
});

it("sandi yang sama menghasilkan hash berbeda", async () => {
  expect(await hashSandi("kopi gayo pagi")).not.toBe(await hashSandi("kopi gayo pagi"));
});

it("akun tanpa sandi tidak pernah cocok", async () => {
  expect(await cocokSandi("", null)).toBe(false);
});

it("menolak sandi yang terlalu pendek", () => {
  expect(() => periksaSandiBaru("pendek")).toThrow(/10-200/);
  expect(() => periksaSandiBaru(null)).toThrow();
});
