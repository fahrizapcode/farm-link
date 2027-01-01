import { Suspense } from "react";
import { paket } from "@/lib/data";
import { explorerTxUrl, stellarTestnet } from "@/lib/server/stellar";
import { store } from "@/lib/server/store";
import { verifyLot } from "@/lib/server/verify";
import { LotProofView } from "./lot-proof-view";
import { ResultView } from "./result-view";

export function generateStaticParams() {
  return paket.filter((p) => p.status === "diterima").map((p) => ({ hash: p.hash }));
}

export default function Page({ params }: PageProps<"/verifikasi/[hash]">) {
  return (
    <Suspense>
      <Result params={params} />
    </Suspense>
  );
}

async function Result({ params }: { params: Promise<{ hash: string }> }) {
  const { hash } = await params;
  // Paket contoh masih memakai data tiruan; selain itu diperiksa ke database dan Stellar.
  if (!paket.some((p) => p.hash === hash)) {
    const hasil = await verifyLot(await store(), hash.toLowerCase(), stellarTestnet);
    if (hasil) {
      return <LotProofView hasil={hasil} explorerUrl={hasil.anchor && explorerTxUrl(hasil.anchor.txHash)} />;
    }
  }
  return <ResultView hash={decodeURIComponent(hash)} />;
}
