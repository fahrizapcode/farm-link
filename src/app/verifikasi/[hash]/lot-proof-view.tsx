"use client";

import Link from "next/link";
import { AlertTriangle, CheckCircle2, ChevronLeft, Clock, ExternalLink, XCircle } from "lucide-react";
import { LangSwitch } from "@/components/lang-switch";
import { Logo, Mono, cx } from "@/components/ui";
import { useLang } from "@/lib/i18n";
import type { HasilVerifikasi, StatusVerifikasi } from "@/lib/server/verify";

const gaya: Record<StatusVerifikasi, { icon: typeof Clock; badge: string }> = {
  cocok: { icon: CheckCircle2, badge: "bg-lime text-forest-900" },
  "belum-dicatat": { icon: Clock, badge: "bg-warn-soft text-warn" },
  menunggu: { icon: Clock, badge: "bg-warn-soft text-warn" },
  "ledger-tak-terbaca": { icon: AlertTriangle, badge: "bg-warn-soft text-warn" },
  "data-berubah": { icon: XCircle, badge: "bg-bad-soft text-bad" },
  "ledger-beda": { icon: XCircle, badge: "bg-bad-soft text-bad" },
};

export function LotProofView({ hasil, explorerUrl }: { hasil: HasilVerifikasi; explorerUrl: string | null }) {
  const { t, lang } = useLang();
  const r = t.verify.result;
  const p = t.verify.proof;
  const { lot, anchor } = hasil;
  const { icon: Icon, badge } = gaya[hasil.status];
  const kg = (n: number) => `${n.toLocaleString(lang === "en" ? "en-GB" : "id-ID")} kg`;

  return (
    <div className="min-h-screen bg-cream">
      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex max-w-[1080px] items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <Link href="/">
            <Logo />
          </Link>
          <LangSwitch />
        </div>
      </header>
      <main className="page-enter mx-auto max-w-[1080px] px-4 py-10 sm:px-8">
        <Link href="/verifikasi" className="mb-6 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
          <ChevronLeft className="size-4" /> {r.another}
        </Link>

        <div className="rounded-[28px] bg-forest-900 p-6 text-white sm:p-10">
          <span className={cx("inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium", badge)}>
            <Icon className="size-4" /> {p.status[hasil.status].judul}
          </span>
          <h1 className="mt-6 text-[34px] leading-tight tracking-tight sm:text-[44px]">Lot {lot.kode}</h1>
          <p className="mt-2 text-sm text-white/70">
            {lot.deskripsi} · HS {lot.kodeHS} · {kg(lot.beratBersihKg)} {r.net} · {lot.dibuat}
          </p>
          <p className="mt-6 max-w-2xl text-sm text-white/80">{p.status[hasil.status].isi}</p>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
          <section className="rounded-[var(--radius-card)] border border-line bg-paper">
            <div className="border-b border-line px-5 py-4">
              <h2 className="font-semibold">{r.chain}</h2>
              <p className="text-sm text-muted">{p.chainDesc}</p>
            </div>
            <ul className="divide-y divide-line px-5">
              {hasil.setoran.map((s) => (
                <li key={s.hash} className="py-3.5">
                  <p className="text-sm font-medium">{r.deposit(s.beratKg)}</p>
                  <p className="text-xs text-muted">
                    {s.tanggalSetor} · {s.kebunIdPublik}
                  </p>
                  <Mono className="mt-1 block break-all">{s.hash}</Mono>
                </li>
              ))}
            </ul>
          </section>

          <section className="h-fit rounded-[var(--radius-card)] border border-line bg-paper p-5">
            <h2 className="font-semibold">{r.anchor}</h2>
            <dl className="mt-3 space-y-3 text-sm">
              {[
                [r.network, "Stellar testnet"],
                [p.proofHash, <Mono key="h">{hasil.proofHash}</Mono>],
                [r.merkle, <Mono key="m">{hasil.merkleRoot}</Mono>],
                ...(anchor
                  ? [
                      [r.tx, <Mono key="t">{anchor.txHash}</Mono>],
                      [p.sender, <Mono key="s">{anchor.source}</Mono>],
                      ["Ledger", anchor.ledger ?? "—"],
                      [r.anchored, anchor.waktu ?? "—"],
                    ]
                  : []),
              ].map(([k, v]) => (
                <div key={String(k)}>
                  <dt className="text-muted">{k}</dt>
                  <dd className="break-all">{v}</dd>
                </div>
              ))}
            </dl>
            {explorerUrl && (
              <a
                href={explorerUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-sm text-forest-700 hover:underline"
              >
                {r.explorer} <ExternalLink className="size-3.5" />
              </a>
            )}
          </section>
        </div>
        <p className="mt-6 text-xs leading-relaxed text-muted">{p.disclaimer}</p>
      </main>
    </div>
  );
}
