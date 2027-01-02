import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Card, LotStatus, PageHeader, PillLink, TableWrap, Td, Th } from "@/components/ui";
import { formatKg, formatTanggal } from "@/lib/data";
import { wajibHalaman } from "@/lib/server/akun";
import { listLots } from "@/lib/server/lots";
import { store } from "@/lib/server/store";

export const metadata: Metadata = { title: "Lot" };

export default function LotPage() {
  return (
    <>
      <PageHeader
        eyebrow="F8"
        title="Lot"
        desc="Lot dibentuk dari setoran kebun yang patuh. Volume dibandingkan dengan kapasitas kebun asal; pasokan tidak dicampur."
        actions={<PillLink href="/koperasi/lot/baru">Bentuk lot</PillLink>}
      />
      <Card>
        <TableWrap>
          <thead className="border-b border-line">
            <tr>
              <Th>Lot</Th>
              <Th>Produk</Th>
              <Th>Kode HS</Th>
              <Th className="text-right">Berat bersih</Th>
              <Th className="text-right">Setoran</Th>
              <Th>Dibuat</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            <Suspense fallback={<MemuatLot />}>
              <BarisLot />
            </Suspense>
          </tbody>
        </TableWrap>
      </Card>
    </>
  );
}

async function BarisLot() {
  await wajibHalaman("/koperasi/lot");
  return listLots(await store()).map((l) => (
    <tr key={l.id} className="hover:bg-cream/60">
      <Td>
        <Link href={`/koperasi/lot/${l.id}`} className="block">
          <span className="font-medium">{l.kode}</span>
          <span className="block font-mono text-xs text-muted">{l.id}</span>
        </Link>
      </Td>
      <Td className="text-muted">{l.deskripsi}</Td>
      <Td className="font-mono text-xs">{l.kodeHS}</Td>
      <Td className="text-right">{formatKg(l.beratBersihKg)}</Td>
      <Td className="text-right">{l.jumlahSetoran}</Td>
      <Td className="text-muted">{formatTanggal(l.dibuat)}</Td>
      <Td>
        <LotStatus status={l.status} />
      </Td>
    </tr>
  ));
}

function MemuatLot() {
  return (
    <tr>
      <Td className="text-muted">Memuat lot…</Td>
    </tr>
  );
}
