import { createHash } from "node:crypto";

// Prefiks berbeda untuk daun dan simpul, supaya simpul dalam tidak bisa
// disamarkan sebagai daun (second-preimage attack).
const hash = (prefix: number, ...parts: Buffer[]) =>
  createHash("sha256").update(Buffer.concat([Buffer.from([prefix]), ...parts])).digest();

/** Merkle root dari daftar hash hex. Urutan masukan tidak berpengaruh. */
export function merkleRoot(leaves: string[]): string {
  if (leaves.length === 0) throw new Error("Merkle root butuh minimal satu daun");
  if (leaves.some((l) => !/^[0-9a-f]{64}$/.test(l))) throw new Error("Daun harus hash SHA-256 hex");
  if (new Set(leaves).size !== leaves.length) throw new Error("Daun tidak boleh ganda");

  let level: Buffer[] = [...leaves].sort().map((l) => hash(0, Buffer.from(l, "hex")));
  while (level.length > 1) {
    const next: Buffer[] = [];
    for (let i = 0; i < level.length; i += 2) {
      // Simpul ganjil naik apa adanya, tidak digandakan.
      next.push(i + 1 < level.length ? hash(1, level[i], level[i + 1]) : level[i]);
    }
    level = next;
  }
  return level[0].toString("hex");
}
