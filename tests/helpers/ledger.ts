import type { Ledger, LedgerTx } from "@/lib/server/stellar";

/** Ledger tiruan di memori. `gagalKirim` dilempar setelah atau sebelum transaksi masuk. */
export function ledgerTiruan() {
  const isi = new Map<string, LedgerTx>();
  const l = {
    isi,
    dikirim: 0,
    gagalKirim: null as Error | null,
    masukWalauGagal: false,
    cariError: null as Error | null,
    async siapkan(proofHash: string) {
      const txHash = `tx-${++urut}`;
      return {
        txHash,
        source: "GPENGIRIM",
        kedaluwarsa: new Date("2027-01-01T00:02:00Z"),
        async kirim() {
          l.dikirim++;
          if (!l.gagalKirim || l.masukWalauGagal) {
            isi.set(txHash, {
              source: "GPENGIRIM",
              memoHash: proofHash,
              ledger: 42,
              waktu: "2027-01-01T00:00:05Z",
              berhasil: true,
            });
          }
          if (l.gagalKirim) throw l.gagalKirim;
        },
      };
    },
    async cari(txHash: string) {
      if (l.cariError) throw l.cariError;
      return isi.get(txHash) ?? null;
    },
  } satisfies Ledger & Record<string, unknown>;
  let urut = 0;
  return l;
}
