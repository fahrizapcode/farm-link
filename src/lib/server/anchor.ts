import type { DatabaseSync } from "node:sqlite";
import { transaction } from "./db";
import { catatJejak } from "./jejak";
import { LotError, getLotRow } from "./lots";
import { TxRejected, type Ledger } from "./stellar";

export type AnchorRow = {
  lotId: string;
  proofHash: string;
  txHash: string;
  source: string;
  status: "menunggu" | "tercatat";
  kedaluwarsa: string;
  ledger: number | null;
  waktu: string | null;
};

// Jeda setelah batas waktu transaksi, untuk ledger yang terlambat terbaca di Horizon.
const JEDA_MS = 60_000;

export function getAnchor(db: DatabaseSync, lotId: string): AnchorRow | null {
  const r = db
    .prepare(
      `SELECT lot_id AS lotId, proof_hash AS proofHash, tx_hash AS txHash, source, status, kedaluwarsa, ledger, waktu
       FROM anchor WHERE lot_id = ?`,
    )
    .get(lotId);
  return r ? ({ ...r } as AnchorRow) : null;
}

/** Cocokkan catatan "menunggu" dengan isi ledger. */
async function perbarui(db: DatabaseSync, a: AnchorRow, ledger: Ledger, now: Date): Promise<AnchorRow | null> {
  const tx = await ledger.cari(a.txHash);
  if (tx?.berhasil) {
    db.prepare("UPDATE anchor SET status = 'tercatat', ledger = ?, waktu = ? WHERE tx_hash = ?").run(
      tx.ledger,
      tx.waktu,
      a.txHash,
    );
    return getAnchor(db, a.lotId);
  }
  const pastiGagal = tx !== null || now.getTime() > Date.parse(a.kedaluwarsa) + JEDA_MS;
  if (!pastiGagal) return a;
  db.prepare("DELETE FROM anchor WHERE tx_hash = ? AND status = 'menunggu'").run(a.txHash);
  return null;
}

/**
 * Tulis hash bukti lot ke Stellar, paling banyak sekali per lot.
 * Hash transaksi disimpan sebelum dikirim, jadi kalau koneksi putus di tengah
 * jalan, percobaan berikutnya memeriksa ledger dulu dan tidak mengirim ganda.
 */
export async function anchorLot(
  db: DatabaseSync,
  lotId: string,
  ledger: Ledger,
  now = new Date(),
  oleh: number | null = null,
): Promise<AnchorRow> {
  const l = getLotRow(db, lotId);
  if (!l) throw new LotError(404, "Lot tidak ditemukan.");
  if (l.status === "draf") throw new LotError(422, "Lot masih draf.");
  if (l.status === "perlu-catatan") throw new LotError(422, "Lot masih menunggu catatan pengelola.");

  const lama = getAnchor(db, lotId);
  if (lama?.status === "tercatat") return lama;
  if (lama) {
    const terbaru = await perbarui(db, lama, ledger, now);
    if (terbaru) return terbaru;
  }

  const tx = await ledger.siapkan(l.proofHash);
  const tersimpan = transaction(db, () => {
    const { changes } = db
      .prepare(
        `INSERT INTO anchor (lot_id, proof_hash, tx_hash, source, status, kedaluwarsa)
         VALUES (?, ?, ?, ?, 'menunggu', ?) ON CONFLICT DO NOTHING`,
      )
      .run(lotId, l.proofHash, tx.txHash, tx.source, tx.kedaluwarsa.toISOString());
    if (changes === 0) return false;
    catatJejak(db, oleh, "lot.stellar", lotId, now);
    return true;
  });
  // Permintaan lain mendahului; biarkan yang itu selesai.
  if (!tersimpan) throw new LotError(409, "Lot ini sedang dicatat ke Stellar. Coba lagi sebentar.");

  try {
    await tx.kirim();
  } catch (e) {
    if (e instanceof TxRejected) {
      db.prepare("DELETE FROM anchor WHERE tx_hash = ?").run(tx.txHash);
      throw e;
    }
    // Hasil belum pasti (misalnya timeout): tetap "menunggu" sampai ledger diperiksa.
    return getAnchor(db, lotId)!;
  }
  const terkirim = getAnchor(db, lotId)!;
  let hasil: AnchorRow | null;
  try {
    hasil = await perbarui(db, terkirim, ledger, now);
  } catch {
    return terkirim; // Sudah terkirim, hanya belum terbaca.
  }
  if (!hasil) throw new TxRejected("Transaksi masuk ledger tetapi gagal.");
  return hasil;
}
