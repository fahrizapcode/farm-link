import type { DatabaseSync } from "node:sqlite";
import type { Komoditas } from "@/lib/data";
import { depositHash } from "@/lib/proof/deposit";
import { lotProof } from "@/lib/proof/lot";
import { getAnchor } from "./anchor";
import { getLotRow, lotDeposits } from "./lots";
import type { Ledger } from "./stellar";

/**
 * cocok: data, hash, dan catatan Stellar sama.
 * data-berubah: data di database tidak lagi menghasilkan hash ini.
 * ledger-beda: transaksi ada, tapi isinya bukan hash ini.
 */
export type StatusVerifikasi =
  | "cocok"
  | "belum-dicatat"
  | "menunggu"
  | "data-berubah"
  | "ledger-beda"
  | "ledger-tak-terbaca";

/** Hanya berisi data yang boleh dilihat publik: tanpa nama petani, nama kebun, atau salt. */
export type HasilVerifikasi = {
  status: StatusVerifikasi;
  proofHash: string;
  lot: { kode: string; komoditas: Komoditas; kodeHS: string; deskripsi: string; beratBersihKg: number; dibuat: string };
  merkleRoot: string;
  setoran: { hash: string; beratKg: number; tanggalSetor: string; kebunIdPublik: string }[];
  anchor: { txHash: string; source: string; ledger: number | null; waktu: string | null } | null;
};

export async function verifyLot(db: DatabaseSync, proofHash: string, ledger: Ledger): Promise<HasilVerifikasi | null> {
  if (!/^[0-9a-f]{64}$/.test(proofHash)) return null;
  const r = db.prepare("SELECT id FROM lot WHERE proof_hash = ?").get(proofHash) as { id: string } | undefined;
  if (!r) return null;

  const l = getLotRow(db, r.id)!;
  const setoran = lotDeposits(db, l.id);
  const a = getAnchor(db, l.id);
  const utuh = setoran.length > 0 && lotProof({ ...l, setoran }).proofHash === proofHash;

  async function periksaLedger(): Promise<StatusVerifikasi> {
    if (!a) return "belum-dicatat";
    try {
      const tx = await ledger.cari(a.txHash);
      if (!tx) return a.status === "menunggu" ? "menunggu" : "ledger-beda";
      return tx.berhasil && tx.memoHash === proofHash && tx.source === a.source ? "cocok" : "ledger-beda";
    } catch {
      return "ledger-tak-terbaca";
    }
  }

  return {
    status: utuh ? await periksaLedger() : "data-berubah",
    proofHash,
    lot: {
      kode: l.kode,
      komoditas: l.komoditas,
      kodeHS: l.kodeHS,
      deskripsi: l.deskripsi,
      beratBersihKg: l.beratBersihKg,
      dibuat: l.dibuat,
    },
    merkleRoot: l.merkleRoot,
    setoran: setoran.map((s) => ({
      hash: depositHash(s),
      beratKg: s.beratKg,
      tanggalSetor: s.tanggalSetor,
      kebunIdPublik: s.kebunIdPublik,
    })),
    anchor: a && { txHash: a.txHash, source: a.source, ledger: a.ledger, waktu: a.waktu },
  };
}
