import { canonicalJson } from "./canonical";
import { depositHash, sha256Hex, type DepositProofInput } from "./deposit";
import { merkleRoot } from "./merkle";

export type LotProofInput = {
  id: string;
  kode: string;
  komoditas: string;
  kodeHS: string;
  deskripsi: string;
  beratBersihKg: number;
  dibuat: string;
  setoran: DepositProofInput[];
};

/**
 * Hash bukti lot: satu nilai 32 byte yang ditulis ke Stellar.
 * Status dan catatan pengelola tidak ikut karena boleh berubah setelah dicatat.
 */
export function lotProof(l: LotProofInput): { merkleRoot: string; proofHash: string } {
  const root = merkleRoot(l.setoran.map(depositHash));
  const proofHash = sha256Hex(
    canonicalJson({
      v: 1,
      jenis: "lot",
      id: l.id,
      kode: l.kode,
      komoditas: l.komoditas,
      kodeHS: l.kodeHS,
      deskripsi: l.deskripsi,
      beratBersihKg: l.beratBersihKg,
      dibuat: l.dibuat,
      jumlahSetoran: l.setoran.length,
      merkleRoot: root,
    }),
  );
  return { merkleRoot: root, proofHash };
}
