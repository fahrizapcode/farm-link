import { BASE_FEE, Horizon, Keypair, Memo, Networks, Operation, TransactionBuilder } from "@stellar/stellar-sdk";

// Sengaja dikunci ke testnet. Pindah ke jaringan publik butuh keputusan dan audit tersendiri.
const HORIZON_URL = "https://horizon-testnet.stellar.org";
const BATAS_WAKTU_DETIK = 120;

export const explorerTxUrl = (txHash: string) => `https://stellar.expert/explorer/testnet/tx/${txHash}`;

export type LedgerTx = { source: string; memoHash: string | null; ledger: number; waktu: string; berhasil: boolean };

/** Transaksi yang sudah ditandatangani tapi belum dikirim; hash-nya sudah pasti. */
export type PreparedTx = { txHash: string; source: string; kedaluwarsa: Date; kirim: () => Promise<void> };

export interface Ledger {
  siapkan(proofHash: string): Promise<PreparedTx>;
  cari(txHash: string): Promise<LedgerTx | null>;
}

/** Jaringan menolak transaksi, jadi pasti tidak tercatat dan aman dicoba lagi. */
export class TxRejected extends Error {}
export class StellarNotConfigured extends Error {}

function akunPengirim(): Keypair {
  const secret = process.env.STELLAR_SECRET_KEY;
  if (!secret) throw new StellarNotConfigured("STELLAR_SECRET_KEY belum diisi. Jalankan: npm run stellar:setup");
  try {
    return Keypair.fromSecret(secret);
  } catch {
    throw new StellarNotConfigured("STELLAR_SECRET_KEY tidak sah.");
  }
}

export const stellarTestnet: Ledger = {
  async siapkan(proofHash) {
    const kunci = akunPengirim();
    const server = new Horizon.Server(HORIZON_URL);
    const akun = await server.loadAccount(kunci.publicKey());
    // bumpTo 0 tidak mengubah apa pun; yang penting hanya memo hash-nya.
    const tx = new TransactionBuilder(akun, { fee: BASE_FEE, networkPassphrase: Networks.TESTNET })
      .addOperation(Operation.bumpSequence({ bumpTo: "0" }))
      .addMemo(Memo.hash(proofHash))
      .setTimeout(BATAS_WAKTU_DETIK)
      .build();
    tx.sign(kunci);
    return {
      txHash: Buffer.from(tx.hash()).toString("hex"),
      source: kunci.publicKey(),
      kedaluwarsa: new Date(Number(tx.timeBounds!.maxTime) * 1000),
      async kirim() {
        try {
          await server.submitTransaction(tx);
        } catch (e) {
          const status = (e as { response?: { status?: number } }).response?.status;
          if (status === 400) throw new TxRejected("Jaringan Stellar menolak transaksi.", { cause: e });
          throw e;
        }
      },
    };
  },

  async cari(txHash) {
    const res = await fetch(`${HORIZON_URL}/transactions/${txHash}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Horizon menjawab ${res.status}`);
    const tx = (await res.json()) as {
      source_account: string;
      memo_type: string;
      memo?: string;
      ledger: number;
      created_at: string;
      successful: boolean;
    };
    return {
      source: tx.source_account,
      memoHash: tx.memo_type === "hash" && tx.memo ? Buffer.from(tx.memo, "base64").toString("hex") : null,
      ledger: tx.ledger,
      waktu: tx.created_at,
      berhasil: tx.successful,
    };
  },
};
