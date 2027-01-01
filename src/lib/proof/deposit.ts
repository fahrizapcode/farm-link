import { createHash } from "node:crypto";
import { canonicalJson } from "./canonical";

export type DepositProofInput = {
  id: string;
  kebunIdPublik: string;
  versiGeometri: number;
  beratKg: number;
  tanggalSetor: string;
  periodePanen: string;
  salt: string;
};

export const sha256Hex = (data: string | Uint8Array) => createHash("sha256").update(data).digest("hex");

/**
 * Hash satu setoran. Salt acak mencegah orang menebak isi setoran dengan
 * mencoba semua kombinasi berat dan tanggal. Nama petani sengaja tidak ikut.
 */
export function depositHash(s: DepositProofInput): string {
  return sha256Hex(
    canonicalJson({
      v: 1,
      jenis: "setoran",
      id: s.id,
      kebun: s.kebunIdPublik,
      versiGeometri: s.versiGeometri,
      beratKg: s.beratKg,
      tanggalSetor: s.tanggalSetor,
      periodePanen: s.periodePanen,
      salt: s.salt,
    }),
  );
}
