import { afterEach, expect, it, vi } from "vitest";
import { StellarNotConfigured, stellarTestnet } from "@/lib/server/stellar";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const jawab = (status: number, body: unknown = {}) =>
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(body), { status })));

it("membaca memo hash sebagai hex", async () => {
  const hex = "ab".repeat(32);
  jawab(200, {
    source_account: "G1",
    memo_type: "hash",
    memo: Buffer.from(hex, "hex").toString("base64"),
    ledger: 7,
    created_at: "2027-01-01T00:00:00Z",
    successful: true,
  });
  expect(await stellarTestnet.cari("x")).toEqual({
    source: "G1",
    memoHash: hex,
    ledger: 7,
    waktu: "2027-01-01T00:00:00Z",
    berhasil: true,
  });
});

it("membedakan transaksi yang tidak ada dari Horizon yang bermasalah", async () => {
  jawab(404);
  expect(await stellarTestnet.cari("x")).toBeNull();
  jawab(503);
  await expect(stellarTestnet.cari("x")).rejects.toThrow("503");
});

it.each(["", "bukan-kunci"])("memberi tahu kalau kunci belum benar (%j)", async (kunci) => {
  vi.stubEnv("STELLAR_SECRET_KEY", kunci);
  await expect(stellarTestnet.siapkan("ab".repeat(32))).rejects.toThrow(StellarNotConfigured);
});
