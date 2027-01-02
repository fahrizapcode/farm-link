import type { Metadata } from "next";
import { Suspense } from "react";
import { wajibHalaman } from "@/lib/server/akun";
import { availableDeposits, nextLotNumber } from "@/lib/server/lots";
import { store } from "@/lib/server/store";
import { LotBuilder } from "./builder";

export const metadata: Metadata = { title: "Bentuk lot" };

export default function Page() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Memuat setoran…</p>}>
      <Builder />
    </Suspense>
  );
}

async function Builder() {
  await wajibHalaman("/koperasi/lot/baru");
  const db = await store();
  // Ambil kolom yang dipakai saja; salt tidak boleh sampai ke browser.
  const tersedia = availableDeposits(db).map((s) => ({
    id: s.id,
    kebunId: s.kebunId,
    namaKebun: s.namaKebun,
    namaPetani: s.namaPetani,
    komoditas: s.komoditas,
    luasHa: s.luasHa,
    statusKebun: s.statusKebun,
    beratKg: s.beratKg,
    tanggalSetor: s.tanggalSetor,
    periodePanen: s.periodePanen,
  }));
  return <LotBuilder tersedia={tersedia} kodeAwal={`LG-ARB-${String(nextLotNumber(db)).padStart(3, "0")}`} />;
}
