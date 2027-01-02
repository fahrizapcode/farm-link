import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AlertTriangle, CheckCircle2, ChevronLeft, Link2 } from "lucide-react";
import {
  Badge,
  Card,
  CardHeader,
  KeyVal,
  LotStatus,
  Mono,
  PageHeader,
  PillLink,
  TableWrap,
  Td,
  Th,
} from "@/components/ui";
import {
  formatKg,
  formatTanggal,
  koperasi,
  lot,
  paket,
} from "@/lib/data";
import { wajibHalaman } from "@/lib/server/akun";
import { getAnchor } from "@/lib/server/anchor";
import { LABEL_AKSI, jejakObjek } from "@/lib/server/jejak";
import { getLotRow, lotDeposits } from "@/lib/server/lots";
import { explorerTxUrl } from "@/lib/server/stellar";
import { store } from "@/lib/server/store";
import { depositHash } from "@/lib/proof/deposit";
import { volumePerKebun } from "@/lib/volume";
import { AnchorButton } from "./anchor-button";
import { NoteForm } from "./note-form";

export function generateStaticParams() {
  return lot.map((l) => ({ id: l.id }));
}

export default function Page({ params }: PageProps<"/koperasi/lot/[id]">) {
  return (
    <Suspense>
      <LotDetail params={params} />
    </Suspense>
  );
}

async function LotDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await wajibHalaman(`/koperasi/lot/${encodeURIComponent(id)}`);
  const db = await store();
  const l = getLotRow(db, id);
  if (!l) notFound();
  const st = lotDeposits(db, l.id);
  const jejak = jejakObjek(db, l.id);
  const anchor = getAnchor(db, l.id);
  const pk = paket.find((p) => p.lotId === l.id);
  const perKebun = volumePerKebun(st);
  const adaLebih = perKebun.some((r) => r.lebih);

  return (
    <>
      <Link href="/koperasi/lot" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ChevronLeft className="size-4" /> Semua lot
      </Link>
      <PageHeader
        eyebrow={l.id}
        title={`Lot ${l.kode}`}
        desc={l.deskripsi}
        actions={
          <>
            <LotStatus status={l.status} />
            {pk && (
              <PillLink href={`/koperasi/paket/${pk.id}`}>Buka paket data</PillLink>
            )}
          </>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[1fr_1.5fr]">
        <Card>
          <CardHeader title="Ringkasan lot" />
          <div className="divide-y divide-line px-5">
            <KeyVal k="Komoditas" v={l.komoditas} />
            <KeyVal k="Kode HS" v={<Mono>{l.kodeHS}</Mono>} />
            <KeyVal k="Berat bersih" v={formatKg(l.beratBersihKg)} />
            <KeyVal k="Jumlah setoran" v={st.length} />
            <KeyVal k="Kebun asal" v={perKebun.length} />
            <KeyVal k="Perantara dalam rantai" v="Maks. 1 pengepul" />
            <KeyVal k="Negara produksi" v="Indonesia" />
            <KeyVal k="Merkle root" v={<Mono className="break-all">{l.merkleRoot}</Mono>} />
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Cek kewajaran volume"
            desc={`Asumsi hasil koperasi: ${koperasi.hasilPerHaKg[l.komoditas]} kg/ha/tahun. Ini bukan model mass balance; pasokan tetap dipisahkan.`}
          />
          <ul className="divide-y divide-line">
            {perKebun.map((r) => {
              const pct = Math.min(100, (r.kg / r.kapasitasKg) * 100);
              return (
                <li key={r.kebunId} className="px-5 py-4">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <Link href={`/koperasi/kebun/${r.kebunId}`} className="font-medium hover:underline">
                      {r.namaKebun}
                    </Link>
                    <span className={r.lebih ? "text-bad" : "text-muted"}>
                      {formatKg(r.kg)} / {formatKg(r.kapasitasKg)}
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink/[0.06]">
                    <div className={r.lebih ? "h-full bg-bad" : "h-full bg-ok"} style={{ width: `${pct}%` }} />
                  </div>
                  <p className="mt-1.5 text-xs text-muted">
                    {r.luasHa} ha · {r.namaPetani}
                    {r.lebih && ` · melebihi kapasitas ${formatKg(r.kg - r.kapasitasKg)}`}
                  </p>
                </li>
              );
            })}
          </ul>
          {adaLebih ? (
            <div className="border-t border-line bg-warn-soft/50 p-5">
              <p className="flex items-center gap-2 text-sm font-medium text-warn">
                <AlertTriangle className="size-4" /> Volume melebihi kapasitas kebun asal
              </p>
              {l.catatanPengelola ? (
                <p className="mt-2 text-sm">Catatan pengelola: {l.catatanPengelola}</p>
              ) : (
                <>
                  <p className="mt-1 text-xs text-muted">
                    Lot baru bisa dicatat ke Stellar setelah pengelola menambahkan catatan.
                  </p>
                  <NoteForm lotId={l.id} />
                </>
              )}
            </div>
          ) : (
            <p className="flex items-center gap-2 border-t border-line px-5 py-4 text-sm text-ok">
              <CheckCircle2 className="size-4" /> Semua kebun asal dalam batas kapasitas.
            </p>
          )}
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader
          title="Bukti on-chain"
          desc="Hanya hash yang ditulis ke Stellar testnet. Data petani dan kebun tetap di database."
          action={
            anchor?.status === "tercatat" ? (
              <Badge tone="ok">Tercatat</Badge>
            ) : l.status === "siap-paket" || l.status === "terkirim" ? (
              <AnchorButton lotId={l.id} menunggu={anchor !== null} />
            ) : (
              <Badge>Belum bisa dicatat</Badge>
            )
          }
        />
        <div className="divide-y divide-line px-5">
          <KeyVal
            k="Hash bukti"
            v={
              <Link href={`/verifikasi/${l.proofHash}`} className="hover:underline">
                <Mono className="break-all">{l.proofHash}</Mono>
              </Link>
            }
          />
          {anchor && (
            <KeyVal
              k="Transaksi"
              v={
                <a href={explorerTxUrl(anchor.txHash)} target="_blank" rel="noreferrer" className="hover:underline">
                  <Mono className="break-all">{anchor.txHash}</Mono>
                </a>
              }
            />
          )}
          {anchor?.status === "tercatat" && <KeyVal k="Ledger" v={anchor.ledger} />}
          {anchor?.status === "menunggu" && <KeyVal k="Status" v="Menunggu konfirmasi jaringan" />}
        </div>
      </Card>

      <Card className="mt-4">
        <CardHeader title="Rantai setoran" desc="Setiap setoran menunjuk ke versi geometri yang berlaku saat panen." />
        <TableWrap>
          <thead className="border-b border-line">
            <tr>
              <Th>Setoran</Th>
              <Th>Petani · kebun</Th>
              <Th className="text-right">Berat</Th>
              <Th>Periode panen</Th>
              <Th>Penerima</Th>
              <Th>Hash setoran</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {st.map((s) => (
              <tr key={s.id}>
                <Td>
                  <span className="font-mono text-xs">{s.id}</span>
                  <span className="block text-xs text-muted">{formatTanggal(s.tanggalSetor)}</span>
                </Td>
                <Td>
                  {s.namaPetani}
                  <span className="block text-xs text-muted">
                    {s.kebunId} · geometri v{s.versiGeometri}
                  </span>
                </Td>
                <Td className="text-right">{formatKg(s.beratKg)}</Td>
                <Td className="text-muted">{s.periodePanen}</Td>
                <Td className="text-muted">{s.penerima}</Td>
                <Td>
                  <span className="inline-flex items-center gap-1.5">
                    <Link2 className="size-3.5 text-muted" />
                    <Mono>{depositHash(s).slice(0, 12)}…</Mono>
                  </span>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
        <div className="flex items-center justify-between border-t border-line px-5 py-3 text-sm">
          <span className="text-muted">Total</span>
          <Badge tone="dark">{formatKg(st.reduce((a, s) => a + s.beratKg, 0))}</Badge>
        </div>
      </Card>

      <Card className="mt-4">
        <CardHeader title="Riwayat" desc="Siapa mengubah lot ini dan kapan (WIB)." />
        {jejak.length === 0 ? (
          <p className="px-5 py-4 text-sm text-muted">Belum ada tindakan yang tercatat.</p>
        ) : (
          <ul className="divide-y divide-line">
            {jejak.map((j) => (
              <li key={j.id} className="flex flex-wrap justify-between gap-x-4 px-5 py-3 text-sm">
                <span>
                  {LABEL_AKSI[j.aksi]}
                  <span className="text-muted"> · {j.nama ?? "Tidak diketahui"}</span>
                </span>
                <span className="text-muted">
                  {new Date(j.waktu).toLocaleString("id-ID", {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: "Asia/Jakarta",
                  })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
