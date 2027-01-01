import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import { merkleRoot } from "@/lib/proof/merkle";

const sha = (b: Buffer) => createHash("sha256").update(b).digest();
const a = "aa".repeat(32);
const b = "bb".repeat(32);
const c = "cc".repeat(32);

it("cocok dengan hitungan manual untuk tiga daun", () => {
  const daun = [a, b, c].map((h) => sha(Buffer.concat([Buffer.from([0]), Buffer.from(h, "hex")])));
  const kiri = sha(Buffer.concat([Buffer.from([1]), daun[0], daun[1]]));
  const akar = sha(Buffer.concat([Buffer.from([1]), kiri, daun[2]]));
  expect(merkleRoot([a, b, c])).toBe(akar.toString("hex"));
});

it("tidak bergantung pada urutan, tapi peka terhadap isi", () => {
  expect(merkleRoot([c, a, b])).toBe(merkleRoot([a, b, c]));
  expect(merkleRoot([a, b])).not.toBe(merkleRoot([a, b, c]));
});

it("menolak masukan yang tidak sah", () => {
  expect(() => merkleRoot([])).toThrow();
  expect(() => merkleRoot([a, a])).toThrow();
  expect(() => merkleRoot(["abc"])).toThrow();
});
