"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ChevronLeft, Lock } from "lucide-react";
import {
  Badge,
  Card,
  CardHeader,
  Field,
  KebunStatusBadge,
  PageHeader,
  PillButton,
  cx,
  inputClass,
} from "@/components/ui";
import { formatKg, formatTanggal, type Komoditas, type StatusKebun } from "@/lib/data";
import { sendJson } from "@/lib/send-json";
import { volumePerKebun, type SetoranVolume } from "@/lib/volume";

export type SetoranPilihan = SetoranVolume & {
  id: string;
  statusKebun: StatusKebun;
  tanggalSetor: string;
  periodePanen: string;
};

const KODE_HS: Record<Komoditas, string> = { Kopi: "0901.11 · kopi", Kakao: "1801.00 · kakao" };

export function LotBuilder({ tersedia, kodeAwal }: { tersedia: SetoranPilihan[]; kodeAwal: string }) {
  const router = useRouter();
  const bisa = (s: SetoranPilihan) => s.statusKebun === "siap-ekspor";
  const [pilih, setPilih] = useState<string[]>(tersedia.filter(bisa).map((s) => s.id));
  const [kode, setKode] = useState(kodeAwal);
  const [deskripsi, setDeskripsi] = useState("Green coffee Arabika Gayo, semi-washed, grade 1");
  const [error, setError] = useState("");
  const [sibuk, mulai] = useTransition();

  const terpilih = tersedia.filter((s) => pilih.includes(s.id));
  const total = terpilih.reduce((a, s) => a + s.beratKg, 0);
  const perKebun = volumePerKebun(terpilih);
  const kapasitas = perKebun.reduce((a, r) => a + r.kapasitasKg, 0);
  const adaLebih = perKebun.some((r) => r.lebih);

  const bentuk = () =>
    mulai(async () => {
      setError("");
      try {
        const lot = await sendJson<{ id: string }>("/api/lots", { kode, deskripsi, setoranIds: pilih });
        router.push(`/koperasi/lot/${lot.id}`);
      } catch (e) {
        setError((e as Error).message);
      }
    });

  const toggle = (id: string) => setPilih((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <>
      <Link href="/koperasi/lot" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ChevronLeft className="size-4" /> Semua lot
      </Link>
      <PageHeader
        eyebrow="F8"
        title="Bentuk lot baru"
        desc="Hanya setoran dari kebun siap ekspor (hijau dan legalitas lengkap) yang bisa masuk lot Eropa."
      />

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader title="Pilih setoran" desc={`${tersedia.length} setoran belum masuk lot`} />
          <ul className="divide-y divide-line">
            {tersedia.map((s) => {
              const ok = bisa(s);
              return (
                <li key={s.id}>
                  <label
                    className={cx(
                      "flex items-center gap-4 px-5 py-3.5",
                      ok ? "cursor-pointer hover:bg-cream/60" : "cursor-not-allowed opacity-60",
                    )}
                  >
                    {ok ? (
                      <input
                        type="checkbox"
                        checked={pilih.includes(s.id)}
                        onChange={() => toggle(s.id)}
                        className="size-4 accent-forest-700"
                      />
                    ) : (
                      <Lock className="size-4 text-muted" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">
                        {s.namaPetani} · {formatKg(s.beratKg)}
                      </p>
                      <p className="truncate text-xs text-muted">
                        {s.id} · {s.namaKebun} · {formatTanggal(s.tanggalSetor)} · panen {s.periodePanen}
                      </p>
                    </div>
                    <KebunStatusBadge status={s.statusKebun} />
                  </label>
                </li>
              );
            })}
          </ul>
        </Card>

        <div className="grid content-start gap-4">
          <Card>
            <CardHeader title="Detail lot" />
            <div className="grid gap-4 p-5">
              <Field label="Kode lot">
                <input className={inputClass} value={kode} onChange={(e) => setKode(e.target.value)} />
              </Field>
              <Field label="Deskripsi produk">
                <input className={inputClass} value={deskripsi} onChange={(e) => setDeskripsi(e.target.value)} />
              </Field>
              <Field label="Kode HS">
                <input className={inputClass} value={terpilih[0] ? KODE_HS[terpilih[0].komoditas] : "—"} readOnly />
              </Field>
            </div>
          </Card>

          <Card dark className="p-5">
            <p className="text-sm text-white/60">Berat bersih</p>
            <p className="mt-1 text-[40px] leading-none tracking-tight">{formatKg(total)}</p>
            <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-white/60">Setoran</span>
                <span>{terpilih.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">Kebun asal</span>
                <span>{perKebun.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">Kapasitas kebun asal</span>
                <span>{formatKg(kapasitas)}</span>
              </div>
            </div>
            <div className="mt-4">
              {!adaLebih ? (
                <Badge tone="lime">Volume wajar</Badge>
              ) : (
                <Badge tone="warn">Melebihi kapasitas · butuh catatan</Badge>
              )}
            </div>
            {error && (
              <p role="alert" className="mt-4 rounded-2xl bg-white/10 p-3 text-sm">
                {error}
              </p>
            )}
            <PillButton
              arrow
              className="mt-6 w-full !justify-between"
              onClick={bentuk}
              disabled={sibuk || terpilih.length === 0}
            >
              {sibuk ? "Membentuk lot…" : "Bentuk lot"}
            </PillButton>
          </Card>
        </div>
      </div>
    </>
  );
}
