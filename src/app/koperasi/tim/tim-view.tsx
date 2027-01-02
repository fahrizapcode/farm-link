"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type SubmitEvent } from "react";
import { Badge, Card, CardHeader, PillButton, TableWrap, Td, Th, inputClass } from "@/components/ui";
import { LABEL_PERAN, PERAN_KOPERASI } from "@/lib/peran";
import { sendJson } from "@/lib/send-json";
import type { Anggota } from "@/lib/server/tim";

type Hasil = { anggota: Anggota; tautan: string };

const akses: Record<(typeof PERAN_KOPERASI)[number], string> = {
  admin: "Semua menu koperasi dan kelola tim",
  "staf-ekspor": "Petani, kebun, setoran, lot, paket, arsip",
  enumerator: "Aplikasi lapangan: petani, persetujuan, pemetaan",
  pengepul: "Aplikasi setoran: pindai QR, catat setoran",
};

export function TimView({ tim, sayaId }: { tim: Anggota[]; sayaId: number }) {
  const router = useRouter();
  const [sibuk, mulai] = useTransition();
  const [error, setError] = useState("");
  const [tautan, setTautan] = useState<{ nama: string; url: string } | null>(null);
  const [tersalin, setTersalin] = useState(false);

  const jalankan = (fn: () => Promise<Hasil | void>) =>
    mulai(async () => {
      setError("");
      setTautan(null);
      setTersalin(false);
      try {
        const h = await fn();
        if (h) setTautan({ nama: h.anggota.nama, url: window.location.origin + h.tautan });
        router.refresh();
      } catch (e) {
        setError((e as Error).message);
      }
    });

  const undang = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const isi = Object.fromEntries(new FormData(form));
    jalankan(async () => {
      const h = await sendJson<Hasil>("/api/tim", isi);
      form.reset();
      return h;
    });
  };

  const salin = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setTersalin(true);
    } catch {
      setError("Tidak bisa menyalin otomatis. Salin tautannya secara manual.");
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.6fr_1fr]">
      <div className="grid min-w-0 grid-cols-1 content-start gap-4">
        {error && (
          <p role="alert" className="rounded-2xl bg-bad-soft px-5 py-3 text-sm text-bad">
            {error}
          </p>
        )}
        {tautan && (
          <div role="status" className="rounded-2xl border border-forest-700/30 bg-lime/15 p-5 text-sm">
            <p className="font-medium">Tautan buat kata sandi untuk {tautan.nama}</p>
            <p className="mt-1 text-xs text-muted">
              Kirim sendiri lewat WhatsApp atau email. Berlaku 7 hari, sekali pakai, dan hanya ditampilkan sekarang.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <input
                className={`${inputClass} min-w-0 flex-1 font-mono text-xs`}
                readOnly
                value={tautan.url}
                aria-label="Tautan buat kata sandi"
                onFocus={(e) => e.target.select()}
              />
              <PillButton variant="dark" onClick={() => salin(tautan.url)}>
                {tersalin ? "Tersalin" : "Salin"}
              </PillButton>
            </div>
          </div>
        )}
        <Card>
          <CardHeader title="Anggota" desc={`${tim.length} orang`} />
          <TableWrap>
            <thead className="border-b border-line">
              <tr>
                <Th>Nama</Th>
                <Th>Peran</Th>
                <Th>Status</Th>
                <Th>Tindakan</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {tim.map((m) => (
                <tr key={m.id}>
                  <Td>
                    <span className="font-medium">{m.nama}</span>
                    <span className="block text-xs text-muted">{m.kontak}</span>
                  </Td>
                  <Td>{LABEL_PERAN[m.peran]}</Td>
                  <Td>
                    <Badge tone={!m.aktif ? "bad" : m.punyaSandi ? "ok" : "warn"}>
                      {!m.aktif ? "Nonaktif" : m.punyaSandi ? "Aktif" : "Belum buat sandi"}
                    </Badge>
                  </Td>
                  <Td>
                    <div className="flex gap-4 whitespace-nowrap text-xs">
                      {m.aktif && (
                        <button
                          type="button"
                          disabled={sibuk}
                          className="text-forest-700 hover:underline disabled:opacity-40"
                          onClick={() => jalankan(() => sendJson<Hasil>(`/api/tim/${m.id}/tautan`, {}))}
                        >
                          Buat tautan sandi
                        </button>
                      )}
                      {m.id !== sayaId && (
                        <button
                          type="button"
                          disabled={sibuk}
                          className="text-muted hover:text-ink hover:underline disabled:opacity-40"
                          onClick={() =>
                            jalankan(async () => {
                              await sendJson(`/api/tim/${m.id}`, { aktif: !m.aktif }, "PATCH");
                            })
                          }
                        >
                          {m.aktif ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                      )}
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Card>
      </div>
      <div className="grid content-start gap-4">
        <Card>
          <CardHeader title="Undang anggota" />
          <form onSubmit={undang} className="grid gap-3 p-5">
            <input className={inputClass} name="nama" aria-label="Nama" placeholder="Nama" required maxLength={100} />
            <input className={inputClass} name="kontak" aria-label="Email atau nomor HP" placeholder="Email atau nomor HP" required />
            <select className={inputClass} name="peran" aria-label="Peran" defaultValue="staf-ekspor">
              {PERAN_KOPERASI.map((p) => (
                <option key={p} value={p}>
                  {LABEL_PERAN[p]}
                </option>
              ))}
            </select>
            <PillButton type="submit" arrow disabled={sibuk} className="justify-between">
              {sibuk ? "Memproses…" : "Buat undangan"}
            </PillButton>
          </form>
        </Card>
        <Card>
          <CardHeader title="Hak akses per peran" />
          <ul className="divide-y divide-line">
            {PERAN_KOPERASI.map((p) => (
              <li key={p} className="px-5 py-3 text-sm">
                <span className="font-medium">{LABEL_PERAN[p]}</span>
                <span className="block text-xs text-muted">{akses[p]}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
